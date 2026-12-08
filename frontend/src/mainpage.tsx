
import myLogo from "./assets/logo.jpeg";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";

import "./mainpage.css";
import "./App.css";

import { useSocket } from "./SocketContext";

interface ServerMessage {
    type: string;
    message?: string;
    roomid?: string;
    username?: string;
}

export default function MainPage() {
    const [roomid, setroomid] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const socket = useSocket();

    // Generate a new room ID
    function generateRoomID() {
        const id = uuidv4();
        setroomid(id);
    }

    // Handle room ID input
    const handleuserid = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        setroomid(e.target.value);
    };

    // Join room
    const join = () => {
        const cleanRoomid = roomid.trim();

        if (!cleanRoomid) {
            alert("Please enter Room ID");
            return;
        }

        if (!socket || socket.readyState !== WebSocket.OPEN) {
            alert("WebSocket is not connected yet");
            return;
        }

        // Get access token from localStorage
        const token = localStorage.getItem("accesstoken");

        if (!token) {
            alert("Please login first");
            navigate("/login");
            return;
        }

        setLoading(true);

        // Listen for server responses without overwriting
        // other SocketContext message listeners.
        const handleMessage = (event: MessageEvent) => {
            let data: ServerMessage;

            try {
                data = JSON.parse(event.data);
            } catch {
                return;
            }

            // Authentication successful
            if (data.type === "auth-success") {
                socket.send(
                    JSON.stringify({
                        type: "join",
                        roomid: cleanRoomid
                    })
                );
            }

            // Authentication failed
            else if (data.type === "auth-error") {
                cleanup();
                alert(data.message || "Authentication failed");
            }

            // Room joined successfully
            else if (data.type === "join-success") {
                cleanup();

                navigate(
                    `/EditorPage/${data.roomid || cleanRoomid}`,
                    {
                        state: {
                            username: data.username
                        }
                    }
                );
            }

            // Room joining failed
            else if (data.type === "join-error") {
                cleanup();
                alert(data.message || "Unable to join room");
            }
        };

        const cleanup = () => {
            socket.removeEventListener("message", handleMessage);
            setLoading(false);
        };

        socket.addEventListener("message", handleMessage);

        // First authenticate, then join the room
        socket.send(
            JSON.stringify({
                type: "auth",
                token: token
            })
        );
    };

    return (
        <div>
            <div className="outerbody">

                <img
                    src={myLogo}
                    alt="My Logo"
                    className="logo"
                />

                <h3 className="heading">
                    Paste invitation ROOM ID
                </h3>

                <input
                    type="text"
                    placeholder="Room ID"
                    className="input_box box01"
                    value={roomid}
                    onChange={handleuserid}
                />

                <div className="just">
                    <button
                        className="join"
                        onClick={join}
                        disabled={loading}
                    >
                        {loading ? "Joining..." : "Join"}
                    </button>
                </div>

                <div className="footer_div">
                    <p className="footer">
                        If you don't have an invite then create{" "}
                        <a
                            className="footer_a"
                            href="#"
                            onClick={(e) => {
                                e.preventDefault();
                                generateRoomID();
                            }}
                        >
                            new room
                        </a>
                    </p>
                </div>

            </div>
        </div>
    );
}
