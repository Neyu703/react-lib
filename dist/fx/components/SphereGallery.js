import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import { classes, reducedMotion } from "../motion.js";
/** Where item `at` sits: angle around the axis, tilt up or down, height. */
const place = (layout, at, count) => {
    if (layout === "spiral")
        return { turn: at * 40, tilt: 0, lift: (at - (count - 1) / 2) * 14 };
    const rows = count > 12 ? 3 : count > 5 ? 2 : 1;
    const columns = Math.ceil(count / rows);
    const row = at % rows;
    return { turn: (Math.floor(at / rows) * 360) / columns + (row % 2) * (180 / columns), tilt: (row - (rows - 1) / 2) * -32, lift: 0 };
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
    };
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
    }, [speed]);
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
        turnTo(angle.current + (event.key === "ArrowRight" ? -1 : 1) * (360 / Math.max(1, items.length)));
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
                const { turn, tilt, lift } = place(layout, at, items.length);
                return (_jsx("li", { style: { "--fx-at-turn": `${turn}deg`, "--fx-at-tilt": `${tilt}deg`, "--fx-lift": `${lift}px` }, children: _jsx("button", { type: "button", className: "fx-plain", "aria-label": item.label, onFocus: (event) => {
                            if (!event.currentTarget.matches(":focus-visible"))
                                return;
                            held.current = true;
                            turnTo(-turn);
                        }, onBlur: () => {
                            held.current = false;
                        }, onClick: () => {
                            if (ring.current.dataset.dragged === undefined)
                                onSelect?.(item.id);
                        }, children: item.content }) }, item.id));
            }) }) }));
}
