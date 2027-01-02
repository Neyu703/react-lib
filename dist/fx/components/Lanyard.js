import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { animate, classes, reducedMotion } from "../motion.js";
const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));
/** A badge on a strap: grab it, swing it, let go. It twists in space as it moves and comes to rest like a pendulum. */
export function Lanyard({ label, children, back, length = 90, className }) {
    const strap = useRef(null);
    const badge = useRef(null);
    // Offset of the clip from its rest point and the twist around the strap, each with its speed
    const state = useRef({ x: 0, y: 0, vx: 0, vy: 0, twist: 0, spin: 0 });
    const grip = useRef(null);
    const stop = useRef(null);
    const [flipped, setFlipped] = useState(false);
    const face = useRef(0);
    face.current = flipped ? 180 : 0;
    const draw = () => {
        const { x, y, vx, vy, twist } = state.current;
        const angle = clamp((-x / (length + y || 1)) * 57 - vx * 0.02, 40);
        badge.current.style.transform =
            `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${angle.toFixed(1)}deg) ` +
                `rotateX(${clamp(vy * 0.04, 25).toFixed(1)}deg) rotateY(${twist.toFixed(1)}deg)`;
        // Light slides over the card as it turns
        badge.current.style.setProperty("--fx-glare", `${(50 + Math.sin((twist * Math.PI) / 180) * 80 + x * 0.3).toFixed(1)}%`);
        // The strap sags behind the movement
        strap.current.setAttribute("d", `M 100 0 Q ${(100 + x * 0.25 - vx * 0.03).toFixed(1)} ${(length + y) * 0.55} ${100 + x} ${length + y}`);
    };
    const swing = () => {
        stop.current?.();
        if (reducedMotion()) {
            state.current = { x: 0, y: 0, vx: 0, vy: 0, twist: face.current, spin: 0 };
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
            // The twist springs back to the shown face, and sideways movement keeps stirring it
            s.spin = (s.spin - (s.twist - face.current) * 45 * dt + s.vx * 1.2 * dt) * (1 - 2.4 * dt);
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            s.twist += s.spin * dt;
            draw();
            const energy = Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.twist - face.current) + (Math.abs(s.vx) + Math.abs(s.vy) + Math.abs(s.spin)) / 20;
            return energy > 0.6;
        });
    };
    // Layout effect: its cleanup runs before a pending frame could find the nodes gone
    useLayoutEffect(() => {
        // Falls in once
        state.current = { x: -50, y: -30, vx: 0, vy: 0, twist: -35, spin: 0 };
        swing();
        return () => stop.current?.();
    }, []);
    // Turning over is a swing of the twist towards the other face
    const turned = useRef(flipped);
    useEffect(() => {
        if (turned.current === flipped)
            return;
        turned.current = flipped;
        swing();
    }, [flipped]);
    const move = (event) => {
        const held = grip.current;
        if (!held)
            return;
        const s = state.current;
        if (Math.hypot(event.clientX - held.fromX, event.clientY - held.fromY) > 6)
            held.moved = true;
        const x = clamp(event.clientX - held.x, 110);
        const y = Math.max(-40, Math.min(70, event.clientY - held.y));
        // Capped, or one jerky move would fling the badge around for ages
        s.vx = clamp((x - s.x) * 30, 900);
        s.vy = clamp((y - s.y) * 30, 900);
        s.twist = face.current + clamp(s.vx * 0.08, 60);
        s.x = x;
        s.y = y;
        draw();
    };
    const release = (tap) => {
        if (!grip.current)
            return;
        const { moved } = grip.current;
        grip.current = null;
        if (tap && !moved && back !== undefined)
            setFlipped(!flipped);
        swing();
    };
    const keys = (event) => {
        if ((event.key === "Enter" || event.key === " ") && back !== undefined) {
            event.preventDefault();
            setFlipped(!flipped);
            return;
        }
        const push = { ArrowLeft: -300, ArrowRight: 300, Enter: 300, " ": 300 }[event.key];
        if (push === undefined)
            return;
        event.preventDefault();
        state.current.vx += push;
        swing();
    };
    return (_jsxs("div", { className: classes("fx-lanyard", className), children: [_jsx("svg", { width: "200", height: length, "aria-hidden": "true", children: _jsx("path", { ref: strap, d: `M 100 0 L 100 ${length}` }) }), _jsxs("div", { ref: badge, className: "fx-lanyard-badge", role: "button", tabIndex: 0, "aria-label": label, "aria-pressed": back === undefined ? undefined : flipped, onKeyDown: keys, onPointerDown: (event) => {
                    if (event.button > 0)
                        return;
                    stop.current?.();
                    event.currentTarget.setPointerCapture(event.pointerId);
                    const { x, y } = state.current;
                    grip.current = { x: event.clientX - x, y: event.clientY - y, fromX: event.clientX, fromY: event.clientY, moved: false };
                }, onPointerMove: move, onPointerUp: () => release(true), onPointerCancel: () => release(false), children: [_jsx("div", { className: "fx-lanyard-face", "aria-hidden": flipped || undefined, children: children }), _jsx("div", { className: "fx-lanyard-face fx-lanyard-back", "aria-hidden": !flipped || undefined, children: back })] })] }));
}
