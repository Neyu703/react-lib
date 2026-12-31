import { useCallback, useEffect, useRef } from "react";

import type { StepperContract } from "./contracts.js";

/** Holding a button waits this long before it repeats, then gets faster down to the minimum interval. */
export const STEPPER_DELAY_MS = 400;
const FIRST_INTERVAL_MS = 120;
const MIN_INTERVAL_MS = 40;
const ACCELERATION = 0.85;

/** Cuts the float noise of repeated decimal steps (0.1 + 0.2). */
const round = (value: number): number => Number(value.toFixed(10));

export interface StepperControl {
  /** Takes a value within the limits; false when nothing changes. */
  set: (next: number) => boolean;
  /** One step up or down; false at the limit. */
  move: (direction: -1 | 1) => boolean;
  /** Steps again after `wait` and goes on, ever faster, until `stop` or the limit. */
  repeat: (direction: -1 | 1, wait?: number) => void;
  stop: () => void;
}

/** What plus and minus do to a number, on both platforms. */
export function useStepper({ value, onChange, min, max, step }: Required<Pick<StepperContract, "value" | "onChange" | "min" | "max" | "step">>): StepperControl {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latest = useRef(value);
  latest.current = value;

  const stop = useCallback((): void => clearTimeout(timer.current), []);
  useEffect(() => stop, [stop]);

  const set = (next: number): boolean => {
    const clamped = Math.min(max, Math.max(min, round(next)));
    if (clamped === latest.current) return false;
    latest.current = clamped;
    onChange(clamped);
    return true;
  };
  const move = (direction: -1 | 1): boolean => set(latest.current + direction * step);

  const schedule = (direction: -1 | 1, wait: number, interval: number): void => {
    timer.current = setTimeout(() => {
      if (move(direction)) schedule(direction, interval, Math.max(MIN_INTERVAL_MS, interval * ACCELERATION));
    }, wait);
  };

  return { set, move, repeat: (direction, wait = STEPPER_DELAY_MS) => schedule(direction, wait, FIRST_INTERVAL_MS), stop };
}
