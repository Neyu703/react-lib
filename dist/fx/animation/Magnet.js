import { jsx as _jsx } from "react/jsx-runtime";
import { useRef } from "react";
import { classes, reducedMotion } from "../motion.js";
/** The content leans towards a mouse pointer and springs back. Touch is left alone. */
export function Magnet({ children, strength = 0.3, className }) {
    const ref = useRef(null);
    const move = (event) => {
        if (event.pointerType !== "mouse" || reducedMotion())
            return;
        const box = event.currentTarget.getBoundingClientRect();
        const x = (event.clientX - box.left - box.width / 2) * strength;
        const y = (event.clientY - box.top - box.height / 2) * strength;
        ref.current.style.translate = `${x}px ${y}px`;
    };
    return (_jsx("span", { className: classes("fx-magnet", className), onPointerMove: move, onPointerLeave: () => (ref.current.style.translate = ""), children: _jsx("span", { ref: ref, children: children }) }));
}
