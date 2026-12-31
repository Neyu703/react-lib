import { useState, type CSSProperties } from "react";

import { classes } from "../motion.js";

export type SliderProps = {
  /** Visible name, also the accessible one. */
  label: string;
  /** One number for a single thumb, a pair for a range with two thumbs. */
  value: number | [number, number];
  onChange: (value: number | [number, number]) => void;
  min?: number;
  max?: number;
  step?: number;
  format?: (value: number) => string;
  /** Names of the two thumbs of a range, appended to the label. */
  thumbLabels?: [string, string];
  disabled?: boolean;
  className?: string;
};

const BARS = 32;

/** A slider with one or two thumbs whose bars swell around them. Native range inputs, so keys and touch just work. */
export function Slider({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  format = String,
  thumbLabels = ["von", "bis"],
  disabled,
  className,
}: SliderProps) {
  const [active, setActive] = useState<number | null>(null);
  const values = typeof value === "number" ? [value] : value;
  const share = (of: number): number => (max > min ? (of - min) / (max - min) : 0);
  const low = values.length > 1 ? share(values[0]!) : 0;
  const high = share(values[values.length - 1]!);
  const change = (at: number, next: number): void => {
    if (typeof value === "number") return onChange(next);
    const pair: [number, number] = [value[0], value[1]];
    pair[at] = at === 0 ? Math.min(next, pair[1]) : Math.max(next, pair[0]);
    onChange(pair);
  };

  return (
    <div
      className={classes("fx-slider", className)}
      data-active={active === null ? undefined : true}
      data-disabled={disabled || undefined}
      style={{ "--fx-low": low, "--fx-high": high } as CSSProperties}
    >
      <div className="fx-slider-head">
        <span>{label}</span>
        <output>{values.map(format).join(" – ")}</output>
      </div>
      <div className="fx-slider-track">
        <span className="fx-slider-bars" aria-hidden="true">
          {Array.from({ length: BARS }, (_, at) => {
            const spot = at / (BARS - 1);
            const near = Math.max(0, ...values.map((of) => 1 - Math.abs(spot - share(of)) * 7));
            return <i key={at} data-on={(spot >= low && spot <= high) || undefined} style={{ "--fx-near": near } as CSSProperties} />;
          })}
        </span>
        {values.map((of, at) => (
          <input
            key={at}
            type="range"
            className="fx-slider-input"
            aria-label={values.length > 1 ? `${label} ${thumbLabels[at]}` : label}
            aria-valuetext={format(of)}
            min={min}
            max={max}
            step={step}
            value={of}
            disabled={disabled}
            // two thumbs on the same spot: the one that can still move away stays on top
            style={{ zIndex: values.length > 1 && at === 0 && share(of) > 0.5 ? 2 : undefined }}
            onChange={(event) => change(at, Number(event.target.value))}
            onPointerDown={() => setActive(at)}
            onPointerUp={() => setActive(null)}
            onPointerCancel={() => setActive(null)}
          />
        ))}
      </div>
    </div>
  );
}
