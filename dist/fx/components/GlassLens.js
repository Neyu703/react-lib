import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import { GlassSurface } from "../../web/display/GlassSurface.js";
import { animate, classes, reducedMotion } from "../motion.js";
/** A drop of glass that floats over the content after the pointer or finger, a little behind and stretched by speed. */
export function GlassLens({ size = 110, className, children, onPointerMove, ...rest }) {
    const lens = useRef(null);
    const at = useRef({ x: 0, y: 0, placed: false });
    const goal = useRef({ x: 0, y: 0 });
    const stop = useRef(null);
    useEffect(() => () => stop.current?.(), []);
    const draw = (dx, dy) => {
        const speed = Math.min(0.35, Math.hypot(dx, dy) / 60);
        const angle = Math.atan2(dy, dx);
        lens.current.style.transform =
            `translate(${at.current.x - size / 2}px, ${at.current.y - size / 2}px) ` +
                `rotate(${angle}rad) scale(${1 + speed}, ${1 - speed / 2}) rotate(${-angle}rad)`;
    };
    const move = (event) => {
        onPointerMove?.(event);
        const box = event.currentTarget.getBoundingClientRect();
        goal.current = { x: event.clientX - box.left, y: event.clientY - box.top };
        if (!at.current.placed || reducedMotion()) {
            at.current = { ...goal.current, placed: true };
            draw(0, 0);
            return;
        }
        stop.current?.();
        stop.current = animate(() => {
            const dx = (goal.current.x - at.current.x) * 0.16;
            const dy = (goal.current.y - at.current.y) * 0.16;
            at.current.x += dx;
            at.current.y += dy;
            draw(dx, dy);
            return Math.hypot(dx, dy) > 0.05;
        });
    };
    return (_jsxs("div", { ...rest, className: classes("fx-lens-area", className), onPointerMove: move, children: [children, _jsx("div", { ref: lens, className: "fx-lens", style: { width: size, height: size }, "aria-hidden": "true", children: _jsx(GlassSurface, { radius: size / 2, depth: 90 }) })] }));
}
