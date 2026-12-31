import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useState } from "react";
import { classes } from "../motion.js";
import { StatusMark } from "./StatusMark.js";
/** A tool call as a small chip: it spins while running, then shows how it went. */
export function CallChip({ name, status, meta, children, className }) {
    const id = useId();
    const [open, setOpen] = useState(false);
    const head = (_jsxs(_Fragment, { children: [_jsx(StatusMark, { status: status, size: 18 }), _jsx("b", { children: name }), meta ? _jsx("span", { children: meta }) : null] }));
    return (_jsxs("div", { className: classes("fx-call", className), "data-status": status, "data-open": open || undefined, children: [children ? (_jsx("button", { type: "button", className: "fx-call-head fx-plain", "aria-expanded": open, "aria-controls": id, onClick: () => setOpen(!open), children: head })) : (_jsx("div", { className: "fx-call-head", children: head })), children ? (_jsx("div", { className: "fx-call-more", id: id, inert: !open, children: _jsx("div", { children: _jsx("pre", { children: children }) }) })) : null] }));
}
