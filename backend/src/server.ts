
import "dotenv/config";
import { WebSocketServer, WebSocket } from "ws";
import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";
import { prisma } from "./db.js";

// WebSocket server
const wss = new WebSocketServer({ port: 8080 });

// Connected user information
interface User {
    socket: WebSocket;
    userId: number;
    roomid: string;
    username: string;
}

// Authenticated connection information
interface AuthenticatedUser {
    userId: number;
    username: string;
}

// Store currently connected sockets
let AllSockets: User[] = [];

// Store the latest code for each room (in memory)
const roomCodes = new Map<string, string>();

// Store authenticated users against their sockets
const authenticatedSockets = new WeakMap<WebSocket, AuthenticatedUser>();

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is missing");
}

// Send response to a socket
function sendMessage(socket: WebSocket, data: object) {
    if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify(data));
    }
}

// Broadcast all connected users in a room
function broadcastUsers(roomid: string) {

    const users = [...new Set(
        AllSockets
            .filter(user => user.roomid === roomid)
            .map(user => user.username)
    )];

    for (const user of AllSockets) {

        if (
            user.roomid === roomid &&
            user.socket.readyState === WebSocket.OPEN
        ) {
            sendMessage(user.socket, {
                type: "room-users",
                users: users
            });
        }
    }
}

// Remove database membership only when no other
// connection for this user remains in that room.
async function removeMembership(userId: number, roomid: string) {

    const anotherConnectionExists = AllSockets.some(
        user => user.userId === userId && user.roomid === roomid
    );

    if (!anotherConnectionExists) {
        await prisma.websocket.deleteMany({
            where: {
                userId: userId,
                roomid: roomid
            }
        });
    }
}

// Handle new connection
wss.on("connection", (socket) => {

    console.log("New client connected");

    // Handle incoming messages
    socket.on("message", async (data) => {

        try {

            const message = JSON.parse(data.toString());

            // --------------------------------
            // 1. AUTHENTICATION
            // --------------------------------

            if (message.type === "auth") {

                if (authenticatedSockets.has(socket)) {
                    sendMessage(socket, {
                        type: "auth-error",
                        message: "Already authenticated"
                    });
                    return;
                }

                if (
                    typeof message.token !== "string" ||
                    !message.token.trim()
                ) {
                    sendMessage(socket, {
                        type: "auth-error",
                        message: "Authentication token required"
                    });
                    return;
                }

                try {

                    const decoded = jwt.verify(
                        message.token,
                        JWT_SECRET
                    ) as JwtPayload;

                    const userId = decoded.userId;

                    if (
                        typeof userId !== "number" ||
                        !Number.isInteger(userId)
                    ) {
                        throw new Error("Invalid user ID in token");
                    }

                    // Fetch actual user from database
                    const user = await prisma.user.findUnique({
                        where: {
                            id: userId
                        },
                        select: {
                            id: true,
                            username: true
                        }
                    });

                    if (!user) {
                        throw new Error("User not found");
                    }

                    // Save authenticated user against socket
                    authenticatedSockets.set(socket, {
                        userId: user.id,
                        username: user.username
                    });

                    sendMessage(socket, {
                        type: "auth-success",
                        username: user.username
                    });

                    console.log(`${user.username} authenticated`);

                } catch (error) {

                    sendMessage(socket, {
                        type: "auth-error",
                        message: "Invalid or expired token"
                    });

                }

                return;
            }

            // All other messages require authentication
            const authenticatedUser = authenticatedSockets.get(socket);

            if (!authenticatedUser) {

                sendMessage(socket, {
                    type: "error",
                    message: "Please authenticate first"
                });

                return;
            }

            // --------------------------------
            // 2. JOIN ROOM
            // --------------------------------

            if (message.type === "join") {

                const { roomid } = message;

                if (
                    typeof roomid !== "string" ||
                    !roomid.trim()
                ) {
                    sendMessage(socket, {
                        type: "join-error",
                        message: "Room ID is required"
                    });
                    return;
                }

                const cleanRoomid = roomid.trim();

                const { userId, username } = authenticatedUser;

                // Find previous room of this socket
                const previousUser = AllSockets.find(
                    user => user.socket === socket
                );

                const previousRoomid = previousUser?.roomid ?? null;

                // Save membership in PostgreSQL
                await prisma.websocket.upsert({
                    where: {
                        userId_roomid: {
                            userId: userId,
                            roomid: cleanRoomid
                        }
                    },
                    update: {
                        username: username
                    },
                    create: {
                        userId: userId,
                        username: username,
                        roomid: cleanRoomid
                    }
                });

                // Remove previous socket entry
                AllSockets = AllSockets.filter(
                    user => user.socket !== socket
                );

                // Add user to new room
                AllSockets.push({
                    socket,
                    userId,
                    username,
                    roomid: cleanRoomid
                });
                // Send existing room code to the newly joined user
                if (!roomCodes.has(cleanRoomid)) {
                    roomCodes.set(cleanRoomid, "");
                }

                sendMessage(socket, {
                    type: "join-success",
                    roomid: cleanRoomid,
                    username: username
                });

                sendMessage(socket, {
                    type: "code-sync",
                    code: roomCodes.get(cleanRoomid) ?? ""
                });

                console.log(
                    `${username} joined room ${cleanRoomid}`
                );

                // Remove old database membership if necessary
                if (
                    previousRoomid !== null &&
                    previousRoomid !== cleanRoomid
                ) {
                    await removeMembership(userId, previousRoomid);

                    broadcastUsers(previousRoomid);
                }

                // Update users in new room
                broadcastUsers(cleanRoomid);
            }

            // --------------------------------
            // 3. GET USERS
            // --------------------------------

            else if (message.type === "get-users") {

                const roomid = message.roomid;

                if (
                    typeof roomid !== "string" ||
                    !roomid.trim()
                ) {
                    sendMessage(socket, {
                        type: "error",
                        message: "Invalid room ID"
                    });
                    return;
                }

                const cleanRoomid = roomid.trim();

                // Check whether socket belongs to this room
                const isMember = AllSockets.some(
                    user =>
                        user.socket === socket &&
                        user.roomid === cleanRoomid
                );

                if (!isMember) {
                    sendMessage(socket, {
                        type: "error",
                        message: "Join the room first"
                    });
                    return;
                }

                const users = [...new Set(
                    AllSockets
                        .filter(user => user.roomid === cleanRoomid)
                        .map(user => user.username)
                )];

                sendMessage(socket, {
                    type: "room-users",
                    users: users
                });

                console.log("Users found:", users);
            }
            // --------------------------------
            // 4. CODE CHANGE
            // --------------------------------

            else if (message.type === "code-change") {

                const { roomid, code } = message;

                if (
                    typeof roomid !== "string" ||
                    typeof code !== "string"
                ) {
                    return;
                }

                const cleanRoomid = roomid.trim();

                // Check that sender belongs to this room
                const isMember = AllSockets.some(
                    user =>
                        user.socket === socket &&
                        user.roomid === cleanRoomid
                );

                if (!isMember) {
                    sendMessage(socket, {
                        type: "error",
                        message: "You are not a member of this room"
                    });
                    return;
                }

                // Store the latest code
                roomCodes.set(cleanRoomid, code);

                // Broadcast to other users in the same room
                AllSockets.forEach(user => {

                    if (
                        user.roomid === cleanRoomid &&
                        user.socket !== socket &&
                        user.socket.readyState === WebSocket.OPEN
                    ) {
                        sendMessage(user.socket, {
                            type: "code-change",
                            code: code
                        });
                    }

                });
            }
            // --------------------------------
            // GET CURRENT ROOM CODE
            // --------------------------------

            else if (message.type === "get-code") {

                const roomid = message.roomid;

                if (typeof roomid !== "string") return;

                const cleanRoomid = roomid.trim();

                const isMember = AllSockets.some(
                    user =>
                        user.socket === socket &&
                        user.roomid === cleanRoomid
                );

                if (!isMember) return;

                sendMessage(socket, {
                    type: "code-sync",
                    code: roomCodes.get(cleanRoomid) ?? ""
                });
            }

        } catch (error) {

            console.error("WebSocket message error:", error);

            sendMessage(socket, {
                type: "error",
                message: "Something went wrong"
            });

        }

    });

    // --------------------------------
    // 4. DISCONNECT
    // --------------------------------

    socket.on("close", async () => {

        const disconnectedUser = AllSockets.find(
            user => user.socket === socket
        );

        // Remove socket from memory
        AllSockets = AllSockets.filter(
            user => user.socket !== socket
        );

        authenticatedSockets.delete(socket);

        if (disconnectedUser) {

            const { userId, username, roomid } = disconnectedUser;

            console.log(`${username} disconnected`);

            try {

                // Delete DB membership if no other
                // connection for this user is in this room
                await removeMembership(userId, roomid);

            } catch (error) {

                console.error("Database disconnect error:", error);

            }

            // Update remaining room members
            broadcastUsers(roomid);
        }

    });

    socket.on("error", (error) => {
        console.log("WebSocket error:", error.message);
    });

});

// Start server
console.log("WebSocket server running on port 8080");
