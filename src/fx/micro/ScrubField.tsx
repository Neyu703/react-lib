import { useId, useRef, useState, type PointerEvent } from "react";

import { classes } from "../motion.js";

export type ScrubFieldProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Pixels of dragging per step. */
  sensitivity?: number;
  unit?: string;
  disabled?: boolean;
  className?: string;
};

/** A number field whose label is a handle: drag it sideways to change the value, or type and use the arrow keys. */
export function ScrubField({
  label,
  value,
  onChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  sensitivity = 6,
  unit,
  disabled,
  className,
}: ScrubFieldProps) {
  const id = useId();
  const grab = useRef<{ x: number; from: number } | null>(null);
  const [scrubbing, setScrubbing] = useState(false);
  /** What is being typed, while it is not yet a number inside the limits. */
  const [draft, setDraft] = useState<string | null>(null);

  const clamp = (next: number): number => {
    const digits = String(step).split(".")[1]?.length ?? 0;
    return Number(Math.min(max, Math.max(min, next)).toFixed(digits));
  };
  const move = (event: PointerEvent): void => {
    if (!grab.current) return;
    const steps = Math.round((event.clientX - grab.current.x) / sensitivity);
    const next = clamp(grab.current.from + steps * step);
    if (next !== value) onChange(next);
  };
  const stop = (): void => {
    grab.current = null;
    setScrubbing(false);
  };

  return (
    <div className={classes("fx-scrub", className)} data-scrubbing={scrubbing || undefined} data-disabled={disabled || undefined}>
      <label
        htmlFor={id}
        onPointerDown={(event) => {
          if (disabled || event.button > 0) return;
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
          grab.current = { x: event.clientX, from: value };
          setDraft(null);
          setScrubbing(true);
        }}
        onPointerMove={move}
        onPointerUp={stop}
        onPointerCancel={stop}
      >
        {label}
      </label>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        value={draft ?? String(value)}
        min={Number.isFinite(min) ? min : undefined}
        max={Number.isFinite(max) ? max : undefined}
        step={step}
        disabled={disabled}
        onChange={(event) => {
          const text = event.target.value;
          const next = Number(text);
          if (text === "" || next < min || next > max) return setDraft(text);
          setDraft(null);
          onChange(next);
        }}
        onBlur={() => {
          if (draft) onChange(clamp(Number(draft)));
          setDraft(null);
        }}
      />
      {unit ? <span aria-hidden="true">{unit}</span> : null}
    </div>
  );
}
