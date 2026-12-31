import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { classes, reducedMotion } from "../motion.js";
/** Text with depth that turns with the pointer. */
export function DepthText({ text, layers = 10, variant = "block", className }) {
    const move = (event) => {
        if (reducedMotion())
            return;
        const box = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty("--fx-x", ((event.clientX - box.left) / (box.width || 1) - 0.5).toFixed(3));
        event.currentTarget.style.setProperty("--fx-y", ((event.clientY - box.top) / (box.height || 1) - 0.5).toFixed(3));
    };
    return (_jsxs("span", { className: classes("fx-depth", `fx-${variant}`, className), onPointerMove: move, onPointerLeave: (event) => event.currentTarget.removeAttribute("style"), children: [_jsx("span", { className: "fx-sr", children: text }), Array.from({ length: layers + 1 }, (_, at) => (_jsx("span", { "aria-hidden": "true", style: { "--fx-layer": layers - at, "--fx-of": layers }, children: text }, at)))] }));
}
