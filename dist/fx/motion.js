import { useEffect, useState } from "react";
import { reducedMotion } from "../effects/ticker.js";
export { reducedMotion };
/** True once the element is on screen. Without IntersectionObserver it counts as visible. */
export function useInView(ref) {
    const [seen, setSeen] = useState(false);
    useEffect(() => {
        const element = ref.current;
        if (!element || typeof IntersectionObserver === "undefined") {
            setSeen(true);
            return undefined;
        }
        const observer = new IntersectionObserver((entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
                setSeen(true);
                observer.disconnect();
            }
        });
        observer.observe(element);
        return () => observer.disconnect();
    }, [ref]);
    return seen;
}
/** Calls `frame` with the elapsed milliseconds until it returns false. Returns the stop function. */
export function animate(frame) {
    let start;
    let id = requestAnimationFrame(function step(time) {
        start ??= time;
        if (frame(time - start))
            id = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(id);
}
export const classes = (...names) => names.filter(Boolean).join(" ");
