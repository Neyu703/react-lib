import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useRef } from "react";
import { animate, classes, reducedMotion } from "../motion.js";
/** Content that tears apart while the pointer races over it and heals as soon as it rests. */
export function DecayCard({ strength = 60, className, children, onPointerMove, ...rest }) {
    const id = `fx-decay-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
    const map = useRef(null);
    const content = useRef(null);
    const last = useRef(null);
    const amount = useRef(0);
    const stop = useRef(null);
    useEffect(() => () => stop.current?.(), []);
    const apply = (value) => {
        amount.current = value;
        map.current.setAttribute("scale", value.toFixed(1));
        // The filter costs a repaint and softens text, so it is only on while something is torn
        content.current.style.filter = value ? `url(#${id})` : "";
    };
    const move = (event) => {
        onPointerMove?.(event);
        const before = last.current;
        last.current = { x: event.clientX, y: event.clientY };
        if (!before || reducedMotion())
            return;
        const speed = Math.hypot(event.clientX - before.x, event.clientY - before.y);
        apply(Math.min(strength, amount.current + speed * 0.8));
        stop.current?.();
        let value = amount.current;
        stop.current = animate(() => {
            value = value < 0.5 ? 0 : value * 0.9;
            apply(value);
            return value > 0;
        });
    };
    return (_jsxs("div", { ...rest, className: classes("fx-decay", className), onPointerMove: move, onPointerLeave: () => {
            last.current = null;
        }, children: [_jsx("svg", { width: "0", height: "0", "aria-hidden": "true", children: _jsxs("filter", { id: id, x: "-20%", y: "-20%", width: "140%", height: "140%", children: [_jsx("feTurbulence", { type: "fractalNoise", baseFrequency: "0.012 0.04", numOctaves: "2", result: "noise" }), _jsx("feDisplacementMap", { ref: map, in: "SourceGraphic", in2: "noise", scale: "0", xChannelSelector: "R", yChannelSelector: "G" })] }) }), _jsx("div", { ref: content, children: children })] }));
}
