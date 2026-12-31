import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import { classes, reducedMotion } from "../motion.js";
const WHEEL_GAIN = 6;
/** Big lines of text that drift and speed up and lean with the scroll velocity. */
export function VelocityRows({ rows, speed = 50, className }) {
    const ref = useRef(null);
    useEffect(() => {
        if (reducedMotion())
            return undefined;
        let boost = 0;
        let offset = 0;
        let previous;
        let last = window.scrollY;
        const scrolled = () => {
            boost += (window.scrollY - last) * WHEEL_GAIN;
            last = window.scrollY;
        };
        window.addEventListener("scroll", scrolled, { passive: true });
        let id = requestAnimationFrame(function step(now) {
            const delta = previous === undefined ? 0 : Math.min(0.05, (now - previous) / 1000);
            previous = now;
            boost *= Math.exp(-delta * 4);
            offset += (speed + Math.abs(boost)) * delta * Math.sign(boost || 1);
            ref.current.querySelectorAll(".fx-velocity-row").forEach((row, at) => {
                const half = row.scrollWidth / 2 || 1;
                const move = (((at % 2 ? offset : -offset) % half) - half) % half;
                row.style.transform = `translate3d(${move}px,0,0) skewX(${Math.max(-12, Math.min(12, -boost / 60))}deg)`;
            });
            id = requestAnimationFrame(step);
        });
        return () => {
            cancelAnimationFrame(id);
            window.removeEventListener("scroll", scrolled);
        };
    }, [speed]);
    return (_jsx("div", { ref: ref, className: classes("fx-velocity", className), children: rows.map((row, at) => (_jsxs("div", { className: "fx-velocity-row", children: [_jsx("span", { children: `${row} `.repeat(4) }), _jsx("span", { "aria-hidden": "true", children: `${row} `.repeat(4) })] }, at))) }));
}
