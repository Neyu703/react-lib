import { jsx as _jsx } from "react/jsx-runtime";
import { useRef } from "react";
import { classes, reducedMotion } from "../motion.js";
const REACH = 120;
/** A bar of icon buttons that grow as the mouse comes near. Nothing moves around them. */
export function Dock({ items, label, zoom = 1.4, className }) {
    const ref = useRef(null);
    const scale = (pointer) => {
        for (const button of ref.current.querySelectorAll("button")) {
            const box = button.getBoundingClientRect();
            const distance = pointer === null ? REACH : Math.abs(pointer - box.left - box.width / 2);
            const near = Math.max(0, 1 - distance / REACH);
            button.style.setProperty("--fx-zoom", String(1 + (zoom - 1) * near));
        }
    };
    const move = (event) => {
        if (event.pointerType === "mouse" && !reducedMotion())
            scale(event.clientX);
    };
    return (_jsx("nav", { ref: ref, className: classes("fx-dock", className), "aria-label": label, style: { "--fx-max-zoom": zoom }, onPointerMove: move, onPointerLeave: () => scale(null), children: items.map((item) => (_jsx("button", { type: "button", "aria-label": item.label, title: item.label, "aria-current": item.active ? "page" : undefined, onClick: item.onSelect, children: item.icon }, item.id))) }));
}
