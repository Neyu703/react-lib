import { useEffect, useRef } from "react";
import { reducedMotion } from "./motion.js";
/**
 * Runs `draw` every frame while the canvas is on screen. The element listening for the pointer is the
 * canvas' parent, so content layered above the canvas does not swallow it.
 */
export function useCanvas(draw, deps = [], 
/** Runs the loop despite reduced motion, because the user asked for the movement. */
moving = false) {
    const ref = useRef(null);
    const latest = useRef(draw);
    latest.current = draw;
    useEffect(() => {
        const canvas = ref.current;
        const ctx = canvas.getContext("2d");
        if (!ctx)
            return undefined;
        const host = canvas.parentElement;
        const still = reducedMotion() && !moving;
        const pointer = { x: 0, y: 0, inside: false, down: false };
        let width = 0;
        let height = 0;
        let time = 0;
        let previous;
        let id = 0;
        let visible = true;
        const paint = (delta) => {
            latest.current({ ctx, width, height, time, delta, pointer, still });
        };
        const resize = () => {
            const ratio = Math.min(window.devicePixelRatio || 1, 2);
            width = canvas.clientWidth;
            height = canvas.clientHeight;
            canvas.width = Math.round(width * ratio);
            canvas.height = Math.round(height * ratio);
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            if (still)
                paint(0);
        };
        const step = (now) => {
            const delta = previous === undefined ? 0 : Math.min(0.05, (now - previous) / 1000);
            previous = now;
            time += delta;
            paint(delta);
            id = requestAnimationFrame(step);
        };
        const run = () => {
            cancelAnimationFrame(id);
            previous = undefined;
            if (visible && !still)
                id = requestAnimationFrame(step);
        };
        const move = (event) => {
            const box = canvas.getBoundingClientRect();
            pointer.x = event.clientX - box.left;
            pointer.y = event.clientY - box.top;
            pointer.inside = true;
        };
        const down = (event) => {
            move(event);
            pointer.down = true;
        };
        const up = () => {
            pointer.down = false;
        };
        const leave = () => {
            pointer.inside = false;
            pointer.down = false;
        };
        host.addEventListener("pointermove", move);
        host.addEventListener("pointerdown", down);
        host.addEventListener("pointerup", up);
        host.addEventListener("pointerleave", leave);
        const sizes = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
        sizes?.observe(canvas);
        const sight = typeof IntersectionObserver === "undefined"
            ? null
            : new IntersectionObserver((entries) => {
                visible = entries.some((entry) => entry.isIntersecting);
                run();
            });
        sight?.observe(canvas);
        resize();
        run();
        return () => {
            cancelAnimationFrame(id);
            sizes?.disconnect();
            sight?.disconnect();
            host.removeEventListener("pointermove", move);
            host.removeEventListener("pointerdown", down);
            host.removeEventListener("pointerup", up);
            host.removeEventListener("pointerleave", leave);
        };
    }, [...deps, moving]);
    return ref;
}
