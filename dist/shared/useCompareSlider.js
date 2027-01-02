import { useEffect, useRef, useState } from "react";
import { clampPercent } from "./defaults.js";
/** How far the ends of the line may lag behind the handle, in percent of the width. */
export const COMPARE_BEND = 12;
/** The spring that pulls the ends after the handle; damped a little below critical, so that they swing once. */
const STIFFNESS = 0.0002;
const DAMPING = 0.017;
/** Longest step of the spring in ms, and the longest gap a stalled tab may make up. */
const STEP_MS = 8;
const MAX_MS = 64;
const KEY_STEPS = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 };
/** The value a key leads to on a compare slider, or null for keys that are not its own. */
export function compareKey(value, key) {
    if (key === "Home")
        return 0;
    if (key === "End")
        return 100;
    const step = KEY_STEPS[key];
    return step === undefined ? null : clampPercent(value + step);
}
/** Where the line stands at `share` (0 top to 1 bottom): the ends at `tail`, the middle at `position`. */
export const curveAt = (position, tail, share) => clampPercent(tail + (position - tail) * 4 * share * (1 - share));
/**
 * Where the ends of the line stand: they follow `position` on a spring. `isStill` true means they are there at once.
 */
export function useTrail(position, isStill) {
    const [tail, setTail] = useState(position);
    const spring = useRef({ at: position, speed: 0 });
    const goal = useRef(position);
    goal.current = position;
    const frame = useRef(0);
    const still = isStill();
    useEffect(() => {
        const state = spring.current;
        if (still) {
            cancelAnimationFrame(frame.current);
            frame.current = 0;
            state.at = position;
            state.speed = 0;
            setTail(position);
            return;
        }
        if (frame.current !== 0)
            return;
        let last = Date.now();
        const tick = () => {
            const now = Date.now();
            for (let left = Math.min(now - last, MAX_MS); left > 0; left -= STEP_MS) {
                const step = Math.min(left, STEP_MS);
                state.speed += ((goal.current - state.at) * STIFFNESS - state.speed * DAMPING) * step;
                state.at += state.speed * step;
            }
            last = now;
            const done = Math.abs(goal.current - state.at) < 0.05 && Math.abs(state.speed) < 0.001;
            if (done) {
                state.at = goal.current;
                state.speed = 0;
            }
            frame.current = done ? 0 : requestAnimationFrame(tick);
            setTail(state.at);
        };
        frame.current = requestAnimationFrame(tick);
    }, [position, still]);
    useEffect(() => () => {
        cancelAnimationFrame(frame.current);
        frame.current = 0;
    }, []);
    return still ? position : position + Math.min(COMPARE_BEND, Math.max(-COMPARE_BEND, tail - position));
}
