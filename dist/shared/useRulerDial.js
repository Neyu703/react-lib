import { useCallback, useEffect, useRef, useState } from "react";
/** Distance between two ticks in px. */
export const RULER_GAP = 12;
/** Ticks drawn on each side of the needle. */
export const RULER_REACH = 20;
/** Time constant of the coasting after a swipe, in ms. */
const COAST_MS = 325;
/** A tap glides much quicker than a swipe coasts. */
const TAP_MS = 90;
/** Resting this long before letting go means no swipe. */
const REST_MS = 80;
/** Speed in px/ms at which the needle leans all the way. */
const FULL_LEAN = 1.5;
/** Movement below this many px is a tap. */
export const TAP_SLOP = 4;
const limit = (value, low, high) => Math.min(high, Math.max(low, value));
/** The movement of a ruler dial, on both platforms. */
export function useRulerDial({ value, onChange, min, max, step, isStill }) {
    const last = Math.max(0, Math.floor((max - min) / step + 1e-9));
    const valueAt = (index) => Number((min + index * step).toFixed(10));
    const rest = limit(Math.round((value - min) / step), 0, last);
    // null: at rest, where the value says
    const [moving, setMoving] = useState(null);
    const [lean, setLean] = useState(0);
    const at = useRef(null);
    const frame = useRef(0);
    const settle = useRef(undefined);
    const gesture = useRef({ from: 0, dx: 0, time: 0, speed: 0 });
    const latest = useRef(value);
    latest.current = value;
    const halt = useCallback(() => {
        cancelAnimationFrame(frame.current);
        clearTimeout(settle.current);
    }, []);
    useEffect(() => halt, [halt]);
    const show = (position) => {
        at.current = position;
        setMoving(position);
    };
    const emit = (position) => {
        const next = valueAt(Math.round(position));
        if (next === latest.current)
            return;
        latest.current = next;
        onChange(next);
    };
    const finish = (index) => {
        show(null);
        setLean(0);
        emit(index);
    };
    const current = () => at.current ?? rest;
    const glide = (target, time) => {
        const from = current();
        if (isStill() || from === target)
            return finish(target);
        const start = Date.now();
        const tick = () => {
            const left = (from - target) * Math.exp(-(Date.now() - start) / time);
            if (Math.abs(left) < 0.02)
                return finish(target);
            show(target + left);
            setLean(limit((left / time) * (RULER_GAP / FULL_LEAN), -1, 1));
            emit(target + left);
            frame.current = requestAnimationFrame(tick);
        };
        frame.current = requestAnimationFrame(tick);
    };
    const go = (index) => {
        halt();
        finish(limit(index, 0, last));
    };
    return {
        position: moving ?? rest,
        lean,
        last,
        valueAt,
        grab: () => {
            halt();
            gesture.current = { from: current(), dx: 0, time: Date.now(), speed: 0 };
            show(gesture.current.from);
            setLean(0);
        },
        drag: (dx) => {
            const { from, dx: before, time, speed } = gesture.current;
            const now = Date.now();
            // Smoothed, so that one jittery event does not decide the swipe
            const next = now > time ? (speed + (dx - before) / (now - time)) / 2 : speed;
            gesture.current = { from, dx, time: now, speed: next };
            const position = limit(from - dx / RULER_GAP, 0, last);
            show(position);
            emit(position);
            if (isStill())
                return;
            setLean(limit(next / FULL_LEAN, -1, 1));
            clearTimeout(settle.current);
            settle.current = setTimeout(() => setLean(0), REST_MS);
        },
        release: () => {
            clearTimeout(settle.current);
            const { time, speed } = gesture.current;
            const fling = isStill() || Date.now() - time > REST_MS ? 0 : speed;
            const target = limit(Math.round(current() - (fling * COAST_MS) / RULER_GAP), 0, last);
            glide(target, COAST_MS);
        },
        tap: (offset) => {
            halt();
            glide(limit(Math.round(current() + offset / RULER_GAP), 0, last), TAP_MS);
        },
        nudge: (steps) => go(Math.round(current()) + steps),
        jump: go,
    };
}
/** The indexes of the ticks to draw around `position`. */
export function ticksAround(position, last) {
    const first = Math.max(0, Math.round(position) - RULER_REACH);
    const end = Math.min(last, Math.round(position) + RULER_REACH);
    return Array.from({ length: end - first + 1 }, (_, index) => first + index);
}
const STEPS = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 };
/** What a key does on a ruler dial; false for keys that are not its own. */
export function rulerKey(dial, key) {
    const steps = STEPS[key];
    if (steps !== undefined)
        dial.nudge(steps);
    else if (key === "Home")
        dial.jump(0);
    else if (key === "End")
        dial.jump(dial.last);
    else
        return false;
    return true;
}
