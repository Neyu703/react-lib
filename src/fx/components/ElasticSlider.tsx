import { type CSSProperties, type PointerEvent, type ReactNode, useRef } from "react";

import { classes, reducedMotion } from "../motion.js";

export type ElasticSliderProps = {
  /** Accessible name. */
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  /** elastic: the track stretches past its ends. liquid: a drop that runs behind the knob. */
  variant?: "elastic" | "liquid";
  /** Shown before and after the track; they are pushed aside when the track stretches. */
  start?: ReactNode;
  end?: ReactNode;
  format?: (value: number) => string;
  className?: string;
};

/** How far the track gives way past an end, in px. */
const GIVE = 36;

/** A range input with a springy look. The native input does the work, so keys, touch and screen readers just work. */
export function ElasticSlider({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  disabled,
  variant = "elastic",
  start,
  end,
  format = String,
  className,
}: ElasticSliderProps) {
  const ref = useRef<HTMLDivElement>(null);
  const fraction = max > min ? (Math.min(max, Math.max(min, value)) - min) / (max - min) : 0;

  const pull = (event: PointerEvent<HTMLInputElement>): void => {
    if (!event.buttons || variant !== "elastic" || disabled || reducedMotion()) return;
    const box = event.currentTarget.getBoundingClientRect();
    const past = Math.max(box.left - event.clientX, 0) || Math.min(box.right - event.clientX, 0);
    // The further out, the harder it gets
    const give = Math.sign(past) * GIVE * (1 - Math.exp(-Math.abs(past) / 90));
    ref.current!.style.setProperty("--fx-pull", `${(-give).toFixed(1)}px`);
    ref.current!.dataset.pull = give > 0 ? "start" : give < 0 ? "end" : "";
  };
  const release = (): void => {
    ref.current!.style.removeProperty("--fx-pull");
    delete ref.current!.dataset.pull;
  };

  return (
    <div
      ref={ref}
      className={classes("fx-slider", `fx-slider-${variant}`, className)}
      data-disabled={disabled || undefined}
      style={{ "--fx-value": fraction } as CSSProperties}
    >
      {start !== undefined ? <span className="fx-slider-start">{start}</span> : null}
      <span className="fx-slider-body">
        <span className="fx-slider-track" aria-hidden="true">
          <span className="fx-slider-fill" />
        </span>
        <span className="fx-slider-knobs" aria-hidden="true">
          <i />
          {variant === "liquid" ? <i /> : null}
        </span>
        <output aria-hidden="true">{format(value)}</output>
        <input
          type="range"
          aria-label={label}
          aria-valuetext={format(value)}
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(Number(event.target.value))}
          onPointerMove={pull}
          onPointerUp={release}
          onPointerCancel={release}
        />
      </span>
      {end !== undefined ? <span className="fx-slider-end">{end}</span> : null}
    </div>
  );
}
