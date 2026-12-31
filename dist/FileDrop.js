import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useState } from "react";
/** Whether a file fits an `accept` list. An empty list takes everything. */
export function acceptsFile(file, accept = "") {
    const rules = accept
        .toLowerCase()
        .split(",")
        .map((rule) => rule.trim())
        .filter(Boolean);
    const name = file.name.toLowerCase();
    const type = file.type.toLowerCase();
    return (rules.length === 0 ||
        rules.some((rule) => rule.startsWith(".") ? name.endsWith(rule) : rule.endsWith("/*") ? type.startsWith(rule.slice(0, -1)) : type === rule));
}
/** A surface to pick files by click or keyboard, or to drop them on. The file input inside does the native part. */
export function FileDrop({ label, onFiles, accept, multiple = false, hint, error, disabled = false, busy = false, id, className, wrongTypeText = "Dieser Dateityp passt hier nicht.", tooManyText = "Bitte nur eine Datei.", }) {
    const own = useId();
    const [over, setOver] = useState(false);
    const [refused, setRefused] = useState("");
    const locked = disabled || busy;
    const message = refused || error;
    const take = (list) => {
        const files = Array.from(list ?? []);
        if (locked || files.length === 0)
            return;
        const fitting = files.filter((file) => acceptsFile(file, accept));
        const problem = fitting.length === 0 ? wrongTypeText : !multiple && files.length > 1 ? tooManyText : "";
        setRefused(problem);
        if (!problem)
            onFiles(fitting);
    };
    const onDragOver = (event) => {
        // Without this the browser would open the file, also on a locked field
        event.preventDefault();
        event.dataTransfer.dropEffect = locked ? "none" : "copy";
        setOver(!locked);
    };
    return (_jsxs("div", { className: ["file-drop", className ?? ""].filter(Boolean).join(" "), children: [_jsxs("label", { className: "file-drop-area", "data-over": over || undefined, "data-locked": locked || undefined, "aria-busy": busy || undefined, onDragOver: onDragOver, onDragLeave: (event) => {
                    if (!event.currentTarget.contains(event.relatedTarget))
                        setOver(false);
                }, onDrop: (event) => {
                    event.preventDefault();
                    setOver(false);
                    take(event.dataTransfer.files);
                }, children: [_jsx("input", { id: id, type: "file", accept: accept, multiple: multiple, disabled: locked, "aria-invalid": message ? true : undefined, "aria-describedby": `${own}-hint ${own}-error`, onChange: (event) => {
                            take(event.target.files);
                            // the same file can be picked again
                            event.target.value = "";
                        } }), _jsx("span", { className: "file-drop-label", children: label })] }), _jsx("span", { id: `${own}-hint`, className: "file-drop-hint", children: hint }), _jsx("span", { id: `${own}-error`, className: "file-drop-error", role: "alert", children: message })] }));
}
