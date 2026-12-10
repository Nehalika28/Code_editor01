
import { useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import CodeMirror from "codemirror";

import { useSocket } from "./SocketContext";

import "codemirror/lib/codemirror.css";
import "codemirror/theme/dracula.css";
import "codemirror/mode/javascript/javascript";
import "codemirror/addon/edit/closebrackets";

const Editor = () => {

    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const editorRef = useRef<
        ReturnType<typeof CodeMirror.fromTextArea> | null
    >(null);

    const socket = useSocket();

    const { roomid } = useParams();

    // 1. Initialize CodeMirror
    useEffect(() => {

        const textarea = textareaRef.current;

        if (!textarea) return;

        const editor = CodeMirror.fromTextArea(textarea, {
            mode: "javascript",
            theme: "dracula",
            lineNumbers: true,
            autoCloseBrackets: true,
        });

        editor.setSize("100%", "500px");

        editorRef.current = editor;

        return () => {
            editor.toTextArea();
            editorRef.current = null;
        };

    }, []);


    // 2. WebSocket communication
    useEffect(() => {

        const editor = editorRef.current;

        if (!socket || !roomid || !editor) return;

        if (socket.readyState !== WebSocket.OPEN) return;

        // Send local editor changes to backend
        const handleEditorChange = (
            instance: CodeMirror.Editor,
            change: CodeMirror.EditorChange
        ) => {

            // Ignore changes received from other users
            if (change.origin === "setValue") return;

            if (socket.readyState !== WebSocket.OPEN) return;

            socket.send(JSON.stringify({
                type: "code-change",
                roomid: roomid,
                code: instance.getValue()
            }));
        };


        // Receive code changes from backend
        const handleSocketMessage = (event: MessageEvent) => {

            const data = JSON.parse(event.data);

            if (
                data.type === "code-sync" ||
                data.type === "code-change"
            ) {

                if (typeof data.code !== "string") return;

                // Update only when content is different
                if (editor.getValue() !== data.code) {
                    editor.setValue(data.code);
                }
            }
        };


        editor.on("change", handleEditorChange);

        socket.addEventListener(
            "message",
            handleSocketMessage
        );

        // Request existing room code
        socket.send(JSON.stringify({
            type: "get-code",
            roomid: roomid
        }));


        return () => {

            editor.off("change", handleEditorChange);

            socket.removeEventListener(
                "message",
                handleSocketMessage
            );

        };

    }, [socket, roomid]);


    return <textarea ref={textareaRef} />;
};

export default Editor;
