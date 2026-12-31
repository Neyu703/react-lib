import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { classes } from "../motion.js";
/** A frame around something an assistant is working on: a light circles it, then it settles with a flash. */
export function RefineFrame({ children, busy, label = "Wird überarbeitet", className }) {
    return (_jsxs("div", { className: classes("fx-refine", className), "data-busy": busy || undefined, "aria-busy": busy, children: [_jsx("div", { className: "fx-refine-content", children: children }), _jsx("span", { className: "fx-sr", role: "status", children: busy ? label : "" })] }));
}
