import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import { classes, reducedMotion } from "../motion.js";
/** The content opens up to its full size while it scrolls into view, and closes on the way back. */
export function ScrollExpand({ children, from = 0.75, className }) {
    const ref = useRef(null);
    useEffect(() => {
        const element = ref.current;
        let frame = 0;
        const measure = () => {
            frame = 0;
            const box = element.getBoundingClientRect();
            // full once the top has travelled from the bottom edge to the middle of the window
            const travelled = (window.innerHeight - box.top) / (window.innerHeight / 2 || 1);
            const progress = reducedMotion() ? 1 : Math.min(1, Math.max(0, travelled));
            element.style.setProperty("--fx-progress", progress.toFixed(3));
        };
        const schedule = () => {
            frame ||= requestAnimationFrame(measure);
        };
        measure();
        window.addEventListener("scroll", schedule, { capture: true, passive: true });
        window.addEventListener("resize", schedule);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", schedule, { capture: true });
            window.removeEventListener("resize", schedule);
        };
    }, []);
    return (_jsx("div", { ref: ref, className: classes("fx-expand", className), style: { "--fx-from": from }, children: _jsx("div", { children: children }) }));
}
