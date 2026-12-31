import { jsx as _jsx } from "react/jsx-runtime";
import { classes } from "../motion.js";
/** A heading whose letters are a window onto a slowly moving picture. */
export function MaskedText({ children, image, className }) {
    return (_jsx("span", { className: classes("fx-masked", className), style: image ? { "--fx-image": `url("${image}")` } : undefined, children: children }));
}
