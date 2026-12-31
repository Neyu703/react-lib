import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useLayoutEffect, useRef } from "react";
import { classes, reducedMotion } from "../motion.js";
/** Degrees and px between two neighbours on the coil. */
const COIL_TURN = 40;
const COIL_LIFT = 14;
/** Puts every item on the coil. It has no ends: what leaves at one side comes back, faded out, at the other. */
const coil = (list, angle) => {
    const count = list.children.length;
    [...list.children].forEach((child, at) => {
        const raw = at + angle / COIL_TURN;
        const t = ((((raw + count / 2) % count) + count) % count) - count / 2;
        const item = child;
        item.style.setProperty("--fx-at-turn", `${(t * COIL_TURN - angle).toFixed(2)}deg`);
        item.style.setProperty("--fx-lift", `${(t * COIL_LIFT).toFixed(1)}px`);
        item.style.opacity = Math.min(1, Math.max(0, count / 2 - Math.abs(t))).toFixed(2);
    });
};
/** Where item `at` sits on the dome: angle around the axis, tilt up or down. The coil is placed frame by frame. */
const place = (at, count) => {
    const rows = count > 12 ? 3 : count > 5 ? 2 : 1;
    const columns = Math.ceil(count / rows);
    const row = at % rows;
    return { turn: (Math.floor(at / rows) * 360) / columns + (row % 2) * (180 / columns), tilt: (row - (rows - 1) / 2) * -32 };
};
/** Items on a sphere or a coil that you spin by dragging, with momentum. Arrow keys step, focus turns to the item. */
export function SphereGallery({ label, items, layout = "dome", speed = 8, onSelect, className }) {
    const ring = useRef(null);
    const angle = useRef(0);
    const velocity = useRef(0);
    const drag = useRef(null);
    const held = useRef(false);
    const turnTo = (value) => {
        angle.current = value;
        ring.current.style.setProperty("--fx-turn", `${value.toFixed(2)}deg`);
        if (layout === "spiral")
            coil(ring.current, value);
    };
    useLayoutEffect(() => turnTo(angle.current), [layout, items.length]);
    useEffect(() => {
        if (reducedMotion())
            return undefined;
        let last;
        let id = requestAnimationFrame(function step(time) {
            const seconds = Math.min(0.05, (time - (last ?? time)) / 1000);
            last = time;
            if (!drag.current && !held.current) {
                turnTo(angle.current + (speed + velocity.current) * seconds);
                velocity.current *= 0.95;
            }
            id = requestAnimationFrame(step);
        });
        return () => cancelAnimationFrame(id);
    }, [speed, layout]);
    const move = (event) => {
        const state = drag.current;
        if (!state)
            return;
        const travel = event.clientX - state.x;
        if (!state.moved && Math.abs(travel) < 6)
            return;
        if (!state.moved)
            event.currentTarget.setPointerCapture(event.pointerId);
        state.moved = true;
        state.x = event.clientX;
        velocity.current = travel * 20;
        turnTo(angle.current + travel * 0.35);
    };
    const release = () => {
        // The flag survives until the click that follows the release
        const moved = drag.current?.moved;
        drag.current = null;
        if (moved)
            ring.current.dataset.dragged = "";
    };
    const keys = (event) => {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft")
            return;
        event.preventDefault();
        velocity.current = 0;
        turnTo(angle.current + (event.key === "ArrowRight" ? -1 : 1) * (layout === "spiral" ? COIL_TURN : 360 / Math.max(1, items.length)));
    };
    return (_jsx("div", { className: classes("fx-sphere", `fx-sphere-${layout}`, className), role: "group", "aria-label": label, onKeyDown: keys, onPointerDown: (event) => {
            if (event.button > 0)
                return;
            delete ring.current.dataset.dragged;
            drag.current = { x: event.clientX, moved: false };
        }, onPointerMove: move, onPointerUp: release, onPointerCancel: release, onPointerEnter: (event) => {
            held.current = event.pointerType === "mouse";
        }, onPointerLeave: () => {
            held.current = false;
        }, children: _jsx("ul", { ref: ring, children: items.map((item, at) => {
                const { turn, tilt } = place(at, items.length);
                return (_jsx("li", { style: layout === "spiral"
                        ? undefined
                        : { "--fx-at-turn": `${turn}deg`, "--fx-at-tilt": `${tilt}deg` }, children: _jsx("button", { type: "button", className: "fx-plain", "aria-label": item.label, onFocus: (event) => {
                            if (!event.currentTarget.matches(":focus-visible"))
                                return;
                            held.current = true;
                            turnTo(layout === "spiral" ? -at * COIL_TURN : -turn);
                        }, onBlur: () => {
                            held.current = false;
                        }, onClick: () => {
                            if (ring.current.dataset.dragged === undefined)
                                onSelect?.(item.id);
                        }, children: item.content }) }, item.id));
            }) }) }));
}
