import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { classes, reducedMotion } from "../motion.js";
/** 4×4 ordered dither: the order in which the squares of a tile clear. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** Milliseconds to lift the veil completely. */
const LIFT_MS = 600;
function paint(canvas, cell, cover) {
    const context = canvas.getContext("2d");
    if (!context)
        return;
    const width = (canvas.width = canvas.clientWidth);
    const height = (canvas.height = canvas.clientHeight);
    context.fillStyle = getComputedStyle(canvas).color;
    for (let row = 0; row * cell < height; row++) {
        for (let column = 0; column * cell < width; column++) {
            // the sweep runs diagonally, the dither gives its front the grain
            const order = BAYER[(row % 4) * 4 + (column % 4)] / 16;
            const place = ((column * cell) / width + (row * cell) / height) / 2;
            if (cover * 2 > order + place)
                context.fillRect(column * cell, row * cell, cell, cell);
        }
    }
}
/** Hides its content behind a pixel veil that dissolves. */
export function DitherVeil({ children, revealed = false, cell = 6, color, className }) {
    const canvas = useRef(null);
    const cover = useRef(1);
    const [near, setNear] = useState(false);
    const open = revealed || near;
    useEffect(() => {
        const element = canvas.current;
        const goal = open ? 0 : 1;
        let frame = 0;
        let previous;
        const step = (now) => {
            const passed = now - (previous ?? now);
            previous = now;
            const change = reducedMotion() ? 1 : passed / LIFT_MS;
            cover.current =
                goal > cover.current ? Math.min(goal, cover.current + change) : Math.max(goal, cover.current - change);
            paint(element, cell, cover.current);
            if (cover.current !== goal)
                frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
        const sizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => paint(element, cell, cover.current));
        sizes?.observe(element);
        return () => {
            cancelAnimationFrame(frame);
            sizes?.disconnect();
        };
    }, [open, cell, color]);
    return (_jsxs("div", { className: classes("fx-veil", open && "fx-open", className), tabIndex: 0, onPointerEnter: () => setNear(true), onPointerLeave: (event) => event.pointerType === "mouse" && setNear(false), onFocus: () => setNear(true), onBlur: () => setNear(false), children: [children, _jsx("canvas", { ref: canvas, "aria-hidden": "true", style: color ? { color } : undefined })] }));
}
