import { useCallback, useEffect, useRef, useState } from "react";

import type { RulerDialContract } from "./contracts.js";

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

const limit = (value: number, low: number, high: number): number => Math.min(high, Math.max(low, value));

type RulerDialOptions = Required<Pick<RulerDialContract, "value" | "onChange" | "min" | "max" | "step">> & {
  /** Asked at the start of every movement: true means no coasting, no gliding, no leaning. */
  isStill: () => boolean;
};

export interface RulerDialControl {
  /** Position of the ruler under the needle, in steps from `min`. */
  position: number;
  /** -1 to 1: how far the needle leans. */
  lean: number;
  /** Index of the last tick. */
  last: number;
  valueAt: (index: number) => number;
  /** A finger or pointer takes the ruler, also out of its coasting. */
  grab: () => void;
  /** `dx`: px moved since `grab`. */
  drag: (dx: number) => void;
  /** Lets go; a swipe coasts on and locks into a tick. */
  release: () => void;
  /** Brings the tick `offset` px beside the needle under it. */
  tap: (offset: number) => void;
  /** Steps at once, as keys do. */
  nudge: (steps: number) => void;
  jump: (index: number) => void;
}

/** The movement of a ruler dial, on both platforms. */
export function useRulerDial({ value, onChange, min, max, step, isStill }: RulerDialOptions): RulerDialControl {
  const last = Math.max(0, Math.floor((max - min) / step + 1e-9));
  const valueAt = (index: number): number => Number((min + index * step).toFixed(10));
  const rest = limit(Math.round((value - min) / step), 0, last);

  // null: at rest, where the value says
  const [moving, setMoving] = useState<number | null>(null);
  const [lean, setLean] = useState(0);
  const at = useRef<number | null>(null);
  const frame = useRef(0);
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined);
  const gesture = useRef({ from: 0, dx: 0, time: 0, speed: 0 });
  const latest = useRef(value);
  latest.current = value;

  const halt = useCallback((): void => {
    cancelAnimationFrame(frame.current);
    clearTimeout(settle.current);
  }, []);
  useEffect(() => halt, [halt]);

  const show = (position: number | null): void => {
    at.current = position;
    setMoving(position);
  };
  const emit = (position: number): void => {
    const next = valueAt(Math.round(position));
    if (next === latest.current) return;
    latest.current = next;
    onChange(next);
  };
  const finish = (index: number): void => {
    show(null);
    setLean(0);
    emit(index);
  };
  const current = (): number => at.current ?? rest;

  const glide = (target: number, time: number): void => {
    const from = current();
    if (isStill() || from === target) return finish(target);
    const start = Date.now();
    const tick = (): void => {
      const left = (from - target) * Math.exp(-(Date.now() - start) / time);
      if (Math.abs(left) < 0.02) return finish(target);
      show(target + left);
      setLean(limit((left / time) * (RULER_GAP / FULL_LEAN), -1, 1));
      emit(target + left);
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  const go = (index: number): void => {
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
      if (isStill()) return;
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
export function ticksAround(position: number, last: number): number[] {
  const first = Math.max(0, Math.round(position) - RULER_REACH);
  const end = Math.min(last, Math.round(position) + RULER_REACH);
  return Array.from({ length: end - first + 1 }, (_, index) => first + index);
}

const STEPS: Readonly<Record<string, number>> = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 };

/** What a key does on a ruler dial; false for keys that are not its own. */
export function rulerKey(dial: RulerDialControl, key: string): boolean {
  const steps = STEPS[key];
  if (steps !== undefined) dial.nudge(steps);
  else if (key === "Home") dial.jump(0);
  else if (key === "End") dial.jump(dial.last);
  else return false;
  return true;
}
