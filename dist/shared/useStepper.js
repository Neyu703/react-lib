import { useCallback, useEffect, useRef } from "react";
/** Holding a button waits this long before it repeats, then gets faster down to the minimum interval. */
export const STEPPER_DELAY_MS = 400;
const FIRST_INTERVAL_MS = 120;
const MIN_INTERVAL_MS = 40;
const ACCELERATION = 0.85;
/** Cuts the float noise of repeated decimal steps (0.1 + 0.2). */
const round = (value) => Number(value.toFixed(10));
/** What plus and minus do to a number, on both platforms. */
export function useStepper({ value, onChange, min, max, step }) {
    const timer = useRef(undefined);
    const latest = useRef(value);
    latest.current = value;
    const stop = useCallback(() => clearTimeout(timer.current), []);
    useEffect(() => stop, [stop]);
    const set = (next) => {
        const clamped = Math.min(max, Math.max(min, round(next)));
        if (clamped === latest.current)
            return false;
        latest.current = clamped;
        onChange(clamped);
        return true;
    };
    const move = (direction) => set(latest.current + direction * step);
    const schedule = (direction, wait, interval) => {
        timer.current = setTimeout(() => {
            if (move(direction))
                schedule(direction, interval, Math.max(MIN_INTERVAL_MS, interval * ACCELERATION));
        }, wait);
    };
    return { set, move, repeat: (direction, wait = STEPPER_DELAY_MS) => schedule(direction, wait, FIRST_INTERVAL_MS), stop };
}
