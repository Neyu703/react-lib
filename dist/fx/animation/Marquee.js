import { jsx as _jsx } from "react/jsx-runtime";
import { Children } from "react";
import { classes } from "../motion.js";
/** An endless row. The second copy only fills the gap and is hidden from assistive technology. */
export function Marquee({ children, duration = 30, reverse, vertical, pauseOnHover = true, className }) {
    const items = Children.toArray(children);
    return (_jsx("div", { className: classes("fx-marquee", reverse && "fx-reverse", vertical && "fx-vertical", pauseOnHover && "fx-pausable", className), style: { "--fx-duration": `${duration}s` }, children: [false, true].map((copy) => (_jsx("div", { className: "fx-marquee-row", "aria-hidden": copy || undefined, inert: copy || undefined, children: items }, String(copy)))) }));
}
