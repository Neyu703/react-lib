import { jsx as _jsx } from "react/jsx-runtime";
import { useRef } from "react";
import { useCanvas } from "../canvas.js";
import { reducedMotion } from "../motion.js";
const COUNT = 150;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
/** Points spread evenly over a sphere. */
const POINTS = Array.from({ length: COUNT }, (_, at) => {
    const y = 1 - (2 * (at + 0.5)) / COUNT;
    const around = Math.sqrt(1 - y * y);
    return { x: Math.cos(at * GOLDEN) * around, y, z: Math.sin(at * GOLDEN) * around, seed: (at * 0.618) % 1 };
});
/** Turns per second of the whole swarm. */
const SPEED = { idle: 0.25, listening: 0.4, thinking: 1.5, searching: 0.7, speaking: 0.5 };
/** The swarm of SignalOrb: each state moves the dots in its own way. */
export function OrbDots({ state, level }) {
    // eased weights, so that a change of state flows instead of jumping
    const mood = useRef({ angle: 0, listening: 0, thinking: 0, searching: 0, speaking: 0, level });
    const draw = ({ ctx, width, height, time, delta, still }) => {
        const now = mood.current;
        const ease = still ? 1 : 1 - Math.exp(-delta * 7);
        for (const name of ["listening", "thinking", "searching", "speaking"]) {
            now[name] += ((state === name ? 1 : 0) - now[name]) * ease;
        }
        now.level += (level - now.level) * ease;
        now.angle += delta * SPEED[state];
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = getComputedStyle(ctx.canvas).color;
        const radius = (Math.min(width, height) / 2) * 0.72;
        const scan = Math.sin(time * 2.4);
        for (const point of POINTS) {
            const swirl = now.thinking * Math.sin(point.y * 4 + time * 5) * 0.9;
            const angle = now.angle + swirl;
            const x = point.x * Math.cos(angle) - point.z * Math.sin(angle);
            const z = point.x * Math.sin(angle) + point.z * Math.cos(angle);
            const ripple = now.listening * now.level * 0.28 * Math.sin(point.y * 7 - time * 9);
            const burst = now.speaking * now.level * 0.32 * Math.max(0, Math.sin(time * 11 + point.seed * 6.28));
            const breathe = 0.04 * Math.sin(time * 1.6);
            const lit = now.searching * Math.max(0, 1 - Math.abs(point.y - scan) * 3.5);
            const reach = radius * (1 + ripple + burst + breathe + lit * 0.14);
            const depth = (z + 1) / 2;
            ctx.globalAlpha = Math.min(1, 0.22 + depth * 0.7 + lit - now.searching * 0.12);
            ctx.beginPath();
            ctx.arc(width / 2 + x * reach, height / 2 + point.y * reach, Math.max(0.5, radius * (0.018 + depth * 0.03 + lit * 0.03)), 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    };
    // without movement the picture only changes with its input
    const canvas = useCanvas(draw, [reducedMotion() ? `${state} ${level}` : ""]);
    return _jsx("canvas", { ref: canvas, "aria-hidden": "true" });
}
