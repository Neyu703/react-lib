import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef } from "react";
import { classes, reducedMotion } from "../motion.js";
/**
 * Characters swell towards the pointer. `--fx-near` (0 to 1) on each of them drives weight, size and colour;
 * with a variable font the weight flows, otherwise it steps.
 */
export function ProximityText({ text, radius = 110, className }) {
    const ref = useRef(null);
    const paint = (x, y) => {
        for (const char of ref.current.querySelectorAll(".fx-char")) {
            const box = char.getBoundingClientRect();
            const distance = x === null ? radius : Math.hypot(x - box.left - box.width / 2, y - box.top - box.height / 2);
            char.style.setProperty("--fx-near", Math.max(0, 1 - distance / radius).toFixed(3));
        }
    };
    return (_jsxs("span", { ref: ref, className: classes("fx-proximity", className), onPointerMove: (event) => !reducedMotion() && paint(event.clientX, event.clientY), onPointerLeave: () => paint(null, 0), children: [_jsx("span", { className: "fx-sr", children: text }), _jsx("span", { "aria-hidden": "true", children: Array.from(text, (char, at) => (_jsx("span", { className: "fx-char", children: char === " " ? "\u00a0" : char }, at))) })] }));
}
