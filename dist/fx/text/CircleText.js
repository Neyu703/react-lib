import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId } from "react";
import { classes } from "../motion.js";
/** Text on a turning circle; pointing at it slows it down. */
export function CircleText({ text, size = 160, duration = 14, className }) {
    const id = useId();
    return (_jsxs("svg", { className: classes("fx-circle-text", className), width: size, height: size, viewBox: "0 0 100 100", role: "img", "aria-label": text, style: { animationDuration: `${duration}s` }, children: [_jsx("path", { id: id, d: "M50 50m-38 0a38 38 0 1 1 76 0a38 38 0 1 1 -76 0", fill: "none" }), _jsx("text", { children: _jsx("textPath", { href: `#${id}`, textLength: "236", lengthAdjust: "spacing", children: text }) })] }));
}
