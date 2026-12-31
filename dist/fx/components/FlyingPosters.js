import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import { animate, classes, reducedMotion } from "../motion.js";
/** A poster is cut into this many strips; each stands at its own angle, which makes the curve. */
const STRIPS = 8;
/** Posters in a scroller. The faster it scrolls, the more each sheet curves in the wind, and it flattens at rest. */
export function FlyingPosters({ label, items, bend = 90, className }) {
    const ref = useRef(null);
    const state = useRef({ last: 0, value: 0, target: 0 });
    const stop = useRef(null);
    useEffect(() => () => stop.current?.(), []);
    const scroll = () => {
        const element = ref.current;
        const s = state.current;
        const speed = element.scrollTop - s.last;
        s.last = element.scrollTop;
        if (reducedMotion())
            return;
        s.target = Math.max(-1, Math.min(1, speed / 40));
        stop.current?.();
        stop.current = animate(() => {
            s.value += (s.target - s.value) * 0.18;
            s.target *= 0.88;
            const rest = Math.abs(s.value) < 0.004 && Math.abs(s.target) < 0.004;
            if (rest)
                s.value = 0;
            const depth = s.value * bend;
            // The angle of the curve near the edges, so that neighbouring strips meet
            const height = element.querySelector("li")?.offsetHeight || 160;
            const lean = (Math.atan((1.75 * depth) / height) * 180) / Math.PI / 0.875;
            element.style.setProperty("--fx-bend", `${depth.toFixed(1)}px`);
            element.style.setProperty("--fx-lean", `${lean.toFixed(2)}deg`);
            return !rest;
        });
    };
    return (_jsx("div", { ref: ref, className: classes("fx-posters", className), role: "group", "aria-label": label, tabIndex: 0, onScroll: scroll, children: _jsx("ul", { children: items.map((item) => (_jsx("li", { "aria-label": item.label, children: Array.from({ length: STRIPS }, (_, at) => {
                    // -0.5 at the top edge, 0.5 at the bottom
                    const u = (at + 0.5) / STRIPS - 0.5;
                    return (_jsx("div", { className: "fx-strip", style: { "--fx-at": at, "--fx-u": u, "--fx-u2": u * u }, "aria-hidden": at > 0 || undefined, inert: at > 0, children: _jsx("div", { children: item.content }) }, at));
                }) }, item.id))) }) }));
}
