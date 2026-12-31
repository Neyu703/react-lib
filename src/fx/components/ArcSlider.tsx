import { type KeyboardEvent, type PointerEvent, useRef } from "react";

import { classes } from "../motion.js";

export type ArcSliderProps = {
  /** Accessible name. */
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  format?: (value: number) => string;
  className?: string;
};

/** The arc spans 240°, open at the bottom. */
const SPAN = 240;
const RADIUS = 80;

const point = (degrees: number): [number, number] => {
  const rad = (degrees * Math.PI) / 180;
  return [100 + RADIUS * Math.sin(rad), 100 - RADIUS * Math.cos(rad)];
};

const [fromX, fromY] = point(-SPAN / 2);
const [toX, toY] = point(SPAN / 2);
const PATH = `M ${fromX} ${fromY} A ${RADIUS} ${RADIUS} 0 1 1 ${toX} ${toY}`;

/** A value on a curved track with the number in the middle. */
export function ArcSlider({ label, value, onChange, min = 0, max = 100, step = 1, disabled, format = String, className }: ArcSliderProps) {
  const held = useRef(false);
  const fraction = max > min ? (Math.min(max, Math.max(min, value)) - min) / (max - min) : 0;
  const [x, y] = point(-SPAN / 2 + fraction * SPAN);

  const set = (next: number): void => {
    const snapped = Number((Math.round((next - min) / step) * step + min).toFixed(10));
    const clamped = Math.min(max, Math.max(min, snapped));
    if (!disabled && clamped !== value) onChange(clamped);
  };
  const aim = (event: PointerEvent<SVGSVGElement>): void => {
    const box = event.currentTarget.getBoundingClientRect();
    const degrees =
      (Math.atan2(event.clientX - box.left - box.width / 2, box.top + box.height / 2 - event.clientY) * 180) / Math.PI;
    set(min + ((Math.min(SPAN / 2, Math.max(-SPAN / 2, degrees)) + SPAN / 2) / SPAN) * (max - min));
  };
  const keys = (event: KeyboardEvent): void => {
    const next = {
      ArrowUp: value + step,
      ArrowRight: value + step,
      ArrowDown: value - step,
      ArrowLeft: value - step,
      PageUp: value + step * 10,
      PageDown: value - step * 10,
      Home: min,
      End: max,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    set(next);
  };

  return (
    <svg
      className={classes("fx-arc-slider", className)}
      viewBox="0 0 200 172"
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuetext={format(value)}
      aria-disabled={disabled || undefined}
      onKeyDown={keys}
      onPointerDown={(event) => {
        if (disabled || event.button > 0) return;
        held.current = true;
        event.currentTarget.setPointerCapture(event.pointerId);
        aim(event);
      }}
      onPointerMove={(event) => {
        if (held.current) aim(event);
      }}
      onPointerUp={() => {
        held.current = false;
      }}
      onPointerCancel={() => {
        held.current = false;
      }}
    >
      <path className="fx-arc-track" d={PATH} />
      <path className="fx-arc-fill" d={PATH} pathLength={100} strokeDasharray={`${fraction * 100} 200`} />
      <circle className="fx-arc-knob" cx={x} cy={y} r={11} />
      <text x={100} y={100}>
        {format(value)}
      </text>
    </svg>
  );
}
