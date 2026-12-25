import { jsx as _jsx } from "react/jsx-runtime";
import { useState } from "react";
import { IconButton } from "./IconButton.js";
/** Deletes on the second click: the first turns the icon into a question, leaving the button (or Escape) takes it back. */
export function DeleteButton({ label, onDelete, armedText = "Löschen?", className }) {
    const [armed, setArmed] = useState(false);
    const [escaped, setEscaped] = useState(false);
    if (!armed)
        return (_jsx(IconButton, { icon: "trash", label: label, className: className, autoFocus: escaped, onClick: () => {
                setEscaped(false);
                setArmed(true);
            } }));
    return (_jsx("button", { type: "button", className: ["delete-armed", className ?? ""].filter(Boolean).join(" "), autoFocus: true, onBlur: () => setArmed(false), onMouseLeave: () => setArmed(false), onKeyDown: (event) => {
            if (event.key !== "Escape")
                return;
            // a surrounding dialog stays open
            event.preventDefault();
            event.stopPropagation();
            setEscaped(true);
            setArmed(false);
        }, onClick: () => {
            setArmed(false);
            onDelete();
        }, children: armedText }));
}
