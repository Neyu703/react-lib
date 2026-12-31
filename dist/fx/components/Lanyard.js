import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import { animate, classes, reducedMotion } from "../motion.js";
/** A badge on a strap: grab it, swing it, let go. It comes to rest like a real pendulum on a rubber band. */
export function Lanyard({ label, children, length = 90, className }) {
    const strap = useRef(null);
    const badge = useRef(null);
    // Offset of the clip from its rest point, and its speed
    const state = useRef({ x: 0, y: 0, vx: 0, vy: 0 });
    const grip = useRef(null);
    const stop = useRef(null);
    const draw = () => {
        const { x, y, vx } = state.current;
        const angle = Math.max(-40, Math.min(40, (-x / (length + y || 1)) * 57 - vx * 0.02));
        badge.current.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${angle.toFixed(1)}deg)`;
        // The strap sags behind the movement
        strap.current.setAttribute("d", `M 100 0 Q ${(100 + x * 0.25 - vx * 0.03).toFixed(1)} ${(length + y) * 0.55} ${100 + x} ${length + y}`);
    };
    const swing = () => {
        stop.current?.();
        if (reducedMotion()) {
            state.current = { x: 0, y: 0, vx: 0, vy: 0 };
            draw();
            return;
        }
        let last = 0;
        stop.current = animate((elapsed) => {
            const dt = Math.min(0.032, (elapsed - last) / 1000);
            last = elapsed;
            const s = state.current;
            s.vx = (s.vx - 60 * s.x * dt) * (1 - 1.4 * dt);
            s.vy = (s.vy - 220 * s.y * dt) * (1 - 6 * dt);
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            draw();
            return Math.abs(s.x) + Math.abs(s.y) + (Math.abs(s.vx) + Math.abs(s.vy)) / 20 > 0.4;
        });
    };
    useEffect(() => {
        // Falls in once
        state.current = { x: -50, y: -30, vx: 0, vy: 0 };
        swing();
        return () => stop.current?.();
    }, []);
    const move = (event) => {
        if (!grip.current)
            return;
        const s = state.current;
        const x = Math.max(-110, Math.min(110, event.clientX - grip.current.x));
        const y = Math.max(-40, Math.min(70, event.clientY - grip.current.y));
        // Capped, or one jerky move would fling the badge around for ages
        s.vx = Math.max(-900, Math.min(900, (x - s.x) * 30));
        s.vy = Math.max(-900, Math.min(900, (y - s.y) * 30));
        s.x = x;
        s.y = y;
        draw();
    };
    const release = () => {
        if (!grip.current)
            return;
        grip.current = null;
        swing();
    };
    const nudge = (event) => {
        const push = { ArrowLeft: -300, ArrowRight: 300, Enter: 300, " ": 300 }[event.key];
        if (push === undefined)
            return;
        event.preventDefault();
        state.current.vx += push;
        swing();
    };
    return (_jsxs("div", { className: classes("fx-lanyard", className), children: [_jsx("svg", { width: "200", height: length, "aria-hidden": "true", children: _jsx("path", { ref: strap, d: `M 100 0 L 100 ${length}` }) }), _jsx("div", { ref: badge, className: "fx-lanyard-badge", role: "button", tabIndex: 0, "aria-label": label, onKeyDown: nudge, onPointerDown: (event) => {
                    if (event.button > 0)
                        return;
                    stop.current?.();
                    event.currentTarget.setPointerCapture(event.pointerId);
                    grip.current = { x: event.clientX - state.current.x, y: event.clientY - state.current.y };
                }, onPointerMove: move, onPointerUp: release, onPointerCancel: release, children: children })] }));
}
