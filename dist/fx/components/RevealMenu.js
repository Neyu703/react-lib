import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useRef, useState } from "react";
import { useDismiss } from "../../web/hooks/useDismiss.js";
import { classes } from "../motion.js";
/** A button that reveals a set of destinations. The same button closes it, as do Escape and a click outside. */
export function RevealMenu({ label, entries, variant = "stagger", className }) {
    const [open, setOpen] = useState(false);
    const root = useRef(null);
    const toggle = useRef(null);
    const id = useId();
    const dismiss = () => {
        setOpen(false);
        if (root.current.contains(document.activeElement))
            toggle.current.focus();
    };
    useDismiss(open, dismiss, toggle, root);
    return (_jsxs("div", { ref: root, className: classes("fx-menu", `fx-menu-${variant}`, open && "fx-open", className), children: [_jsxs("button", { ref: toggle, type: "button", className: "fx-plain fx-menu-toggle", "aria-expanded": open, "aria-controls": id, onClick: () => setOpen(!open), children: [_jsxs("span", { className: "fx-menu-icon", "aria-hidden": "true", children: [_jsx("i", {}), _jsx("i", {})] }), label] }), _jsx("ul", { id: id, className: "fx-menu-panel", inert: !open, children: entries.map((entry, at) => (_jsx("li", { style: { "--fx-at": at, "--fx-tone": entry.tone }, children: _jsxs("button", { type: "button", className: "fx-plain", onClick: () => {
                            setOpen(false);
                            toggle.current.focus();
                            entry.onSelect();
                        }, children: [_jsx("span", { children: entry.label }), entry.detail ? _jsx("small", { children: entry.detail }) : null] }) }, entry.id))) })] }));
}
