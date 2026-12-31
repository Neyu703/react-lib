import { jsx as _jsx } from "react/jsx-runtime";
import { classes } from "../motion.js";
/** A light that runs around the border of its content. Colour from `--fx-accent`. */
export function BorderBeam({ children, duration = 4, width = 2, className }) {
    return (_jsx("div", { className: classes("fx-beam", className), style: { "--fx-duration": `${duration}s`, "--fx-width": `${width}px` }, children: children }));
}
