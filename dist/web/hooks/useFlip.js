import { useLayoutEffect, useRef } from "react";
/** The animation length of the setting Animationen (`--motion`) in ms; 0 when switched off. */
export function motionMs() {
    const value = getComputedStyle(document.documentElement).getPropertyValue("--motion");
    return (Number.parseFloat(value) || 0) * (value.trim().endsWith("ms") ? 1 : 1000);
}
/**
 * Moves the elements marked `data-tile` smoothly when `token` changes (First, Last, Invert, Play): the ones that stay
 * glide to their new place, new ones grow in and removed ones fade out where they were. Needs `position: relative` on the
 * container. Without Web Animations (old webviews, tests) or with the animations switched off nothing moves.
 */
export function useFlip(container, token) {
    const before = useRef(new Map());
    const lastToken = useRef(token);
    useLayoutEffect(() => {
        const root = container.current;
        if (!root)
            return;
        root.querySelectorAll(".flip-ghost").forEach((ghost) => ghost.remove());
        const origin = root.getBoundingClientRect();
        const now = new Map();
        root.querySelectorAll("[data-tile]").forEach((element) => {
            const rect = element.getBoundingClientRect();
            now.set(element.dataset.tile, {
                element,
                box: {
                    left: rect.left - origin.left,
                    top: rect.top - origin.top,
                    width: rect.width,
                    height: rect.height,
                },
            });
        });
        const duration = motionMs();
        const changed = lastToken.current !== token;
        lastToken.current = token;
        if (changed && duration > 0 && typeof root.animate === "function") {
            const timing = { duration, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" };
            now.forEach(({ element, box }, key) => {
                const old = before.current.get(key);
                if (!old)
                    element.animate([
                        { opacity: 0, transform: "scale(0.92)" },
                        { opacity: 1, transform: "none" },
                    ], timing);
                else if (old.box.left !== box.left || old.box.top !== box.top)
                    element.animate([
                        { transform: `translate(${old.box.left - box.left}px, ${old.box.top - box.top}px)` },
                        { transform: "none" },
                    ], timing);
            });
            before.current.forEach(({ box, clone }, key) => {
                if (now.has(key))
                    return;
                clone.classList.add("flip-ghost");
                Object.assign(clone.style, {
                    position: "absolute",
                    left: `${box.left}px`,
                    top: `${box.top}px`,
                    width: `${box.width}px`,
                    height: `${box.height}px`,
                    pointerEvents: "none",
                });
                root.appendChild(clone);
                const fade = clone.animate([
                    { opacity: 1, transform: "none" },
                    { opacity: 0, transform: "scale(0.92)" },
                ], 
                // Leaving is shorter than arriving, and starts at once (ease-out).
                { ...timing, duration: duration * 0.75 });
                fade.onfinish = () => clone.remove();
            });
        }
        before.current = new Map([...now].map(([key, { element, box }]) => [
            key,
            { box, clone: element.cloneNode(true) },
        ]));
    });
}
