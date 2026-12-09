import { jsx as _jsx } from "react/jsx-runtime";
import { useState } from "react";
import { IconButton } from "./IconButton.js";
/** Deletes on the second click: the first turns the icon into a question, leaving the button takes it back. */
export function DeleteButton({ label, onDelete, armedText = "Löschen?", className }) {
    const [armed, setArmed] = useState(false);
    if (!armed)
        return (_jsx(IconButton, { icon: "trash", label: label, className: className, onClick: () => setArmed(true) }));
    return (_jsx("button", { type: "button", className: className, autoFocus: true, onBlur: () => setArmed(false), onMouseLeave: () => setArmed(false), onClick: () => {
            setArmed(false);
            onDelete();
        }, children: armedText }));
}
