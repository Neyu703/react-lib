import { jsx as _jsx } from "react/jsx-runtime";
import { classes } from "../motion.js";
/** Two shifted colour copies of the text tear apart in slices. */
export function GlitchText({ children, when = "always", className }) {
    return (_jsx("span", { className: classes("fx-glitch", `fx-${when}`, className), "data-text": children, children: children }));
}
