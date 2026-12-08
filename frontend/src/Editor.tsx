import { useEffect, useRef } from "react";
import CodeMirror from "codemirror";

import "codemirror/lib/codemirror.css";
import "codemirror/theme/dracula.css";
import "codemirror/mode/javascript/javascript";
import "codemirror/addon/edit/closebrackets";

const Editor = () => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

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

    return () => {
      editor.toTextArea();
    };
  }, []);

  return <textarea ref={textareaRef} />;
};

export default Editor;