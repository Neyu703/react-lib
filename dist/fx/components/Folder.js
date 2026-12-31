import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { classes } from "../motion.js";
/** A folder that opens on click and fans out its first three papers. */
export function Folder({ label, papers, onSelect, icon, className }) {
    const [open, setOpen] = useState(false);
    return (_jsxs("div", { className: classes("fx-folder", open && "fx-open", className), onKeyDown: (event) => {
            if (event.key !== "Escape" || !open)
                return;
            event.stopPropagation();
            setOpen(false);
            event.currentTarget.querySelector(".fx-folder-front").focus();
        }, children: [_jsx("ul", { className: "fx-folder-papers", inert: !open, children: papers.slice(0, 3).map((paper) => (_jsx("li", { children: _jsx("button", { type: "button", className: "fx-plain", "aria-label": paper.label, onClick: () => onSelect?.(paper.id), children: paper.content }) }, paper.id))) }), _jsxs("button", { type: "button", className: "fx-folder-front fx-plain", "aria-expanded": open, onClick: () => setOpen(!open), children: [icon, label] })] }));
}
