import { FRAMES } from "./paint.js";
/** Eight steps in 1.2 seconds, the pace of every effect. */
const STEP_MS = 150;
const listeners = new Set();
let timer;
let frame = 0;
/** The system setting, or `data-motion="off"` on <html> like everywhere else in the lib. */
export const reducedMotion = () => document.documentElement.dataset.motion === "off" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Draws once right away and then on every step, all images from one timer. */
export const animate = (listener) => {
    listener(frame);
    if (reducedMotion())
        return () => { };
    listeners.add(listener);
    timer ??= setInterval(() => {
        if (document.hidden)
            return;
        frame = (frame + 1) % FRAMES;
        listeners.forEach((draw) => draw(frame));
    }, STEP_MS);
    return () => {
        listeners.delete(listener);
        if (listeners.size > 0)
            return;
        clearInterval(timer);
        timer = undefined;
    };
};
