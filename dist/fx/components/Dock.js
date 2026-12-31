import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef } from "react";
import { classes, reducedMotion } from "../motion.js";
const REACH = 120;
/** A bar of icon buttons that swell as the mouse comes near and push their neighbours aside. */
export function Dock({ items, label, zoom = 1.5, variant = "plain", className }) {
    const ref = useRef(null);
    // Resting centres, taken while nothing is shifted: measuring moving buttons would feed back into itself
    const rest = useRef(null);
    const buttons = () => [...ref.current.querySelectorAll("button")];
    const spread = (pointer) => {
        const all = buttons();
        rest.current ??= all.map((button) => {
            const box = button.getBoundingClientRect();
            return box.left + box.width / 2;
        });
        const scales = rest.current.map((centre) => {
            const near = Math.max(0, 1 - Math.abs(pointer - centre) / REACH);
            return 1 + (zoom - 1) * near;
        });
        const extras = all.map((button, at) => (scales[at] - 1) * (button.offsetWidth || 44));
        const total = extras.reduce((sum, extra) => sum + extra, 0);
        let before = -total / 2;
        all.forEach((button, at) => {
            button.style.setProperty("--fx-zoom", scales[at].toFixed(3));
            button.style.setProperty("--fx-shift", `${(before + extras[at] / 2).toFixed(1)}px`);
            before += extras[at];
        });
        ref.current.style.setProperty("--fx-grow", `${(total / 2).toFixed(1)}px`);
    };
    const settle = () => {
        for (const button of buttons()) {
            button.style.removeProperty("--fx-zoom");
            button.style.removeProperty("--fx-shift");
        }
        ref.current.style.removeProperty("--fx-grow");
        rest.current = null;
    };
    const move = (event) => {
        if (event.pointerType === "mouse" && !reducedMotion())
            spread(event.clientX);
    };
    return (_jsx("nav", { ref: ref, className: classes("fx-dock", variant === "glass" && "fx-dock-glass", className), "aria-label": label, onPointerMove: move, onPointerLeave: settle, children: items.map((item) => (_jsxs("button", { type: "button", "aria-label": item.label, "aria-current": item.active ? "page" : undefined, style: item.tone ? { "--fx-tone": item.tone } : undefined, onClick: item.onSelect, children: [_jsx("span", { className: "fx-dock-icon", children: item.icon }), _jsx("span", { className: "fx-dock-label", "aria-hidden": "true", children: item.label })] }, item.id))) }));
}
