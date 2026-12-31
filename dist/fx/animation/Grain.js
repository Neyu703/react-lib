import { jsx as _jsx } from "react/jsx-runtime";
import { classes } from "../motion.js";
/** Film grain over a positioned box. It takes no clicks. */
export function Grain({ opacity = 0.2, animated = true, className }) {
    return (_jsx("span", { className: classes("fx-grain", animated && "fx-live", className), "aria-hidden": "true", style: { opacity } }));
}
