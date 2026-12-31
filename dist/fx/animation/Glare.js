import { jsx as _jsx } from "react/jsx-runtime";
import { classes } from "../motion.js";
/** A sheet of light slides across on hover, focus and press. */
export function Glare({ className, children, ...rest }) {
    return (_jsx("div", { ...rest, className: classes("fx-glare", className), children: children }));
}
