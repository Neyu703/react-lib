import { jsx as _jsx } from "react/jsx-runtime";
import { classes } from "../motion.js";
/** Colours and speed come from `--fx-color`, `--fx-accent` and `--fx-duration`. */
export function ShimmerText({ children, variant = "shine", className }) {
    return _jsx("span", { className: classes("fx-shimmer", `fx-${variant}`, className), children: children });
}
