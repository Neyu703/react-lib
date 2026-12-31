import { useState, type CSSProperties } from "react";

import { classes } from "../motion.js";

export type ContextPart = { label: string; value: number };

export type ContextMeterProps = {
  label: string;
  parts: ContextPart[];
  /** What fits in total. */
  capacity: number;
  format?: (value: number) => string;
  /** Share from which the meter warns. */
  warnAt?: number;
  className?: string;
};

const compact = (value: number): string => value.toLocaleString("de-DE", { notation: "compact", maximumFractionDigits: 1 });

/** A stacked bar of what fills a budget, e.g. a model's context. Pointing at a legend entry lights its part. */
export function ContextMeter({ label, parts, capacity, format = compact, warnAt = 0.85, className }: ContextMeterProps) {
  const [lit, setLit] = useState<string | null>(null);
  const used = parts.reduce((sum, part) => sum + part.value, 0);
  const share = capacity > 0 ? used / capacity : 1;
  const level = share >= 1 ? "full" : share >= warnAt ? "high" : "ok";
  const summary = `${format(used)} von ${format(capacity)}`;
  return (
    <div className={classes("fx-context", className)} data-level={level} data-lit={lit === null ? undefined : true}>
      <div className="fx-context-head">
        <span>{label}</span>
        <output>{summary}</output>
      </div>
      <div
        className="fx-context-bar"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={capacity}
        aria-valuenow={Math.min(used, capacity)}
        aria-valuetext={summary}
      >
        {parts.map((part, at) => (
          <i
            key={part.label}
            data-part={at % 4}
            data-lit={lit === part.label || undefined}
            style={{ "--fx-share": part.value / Math.max(capacity, used) } as CSSProperties}
          />
        ))}
      </div>
      <ul>
        {parts.map((part, at) => (
          <li
            key={part.label}
            tabIndex={0}
            onPointerEnter={() => setLit(part.label)}
            onPointerLeave={() => setLit(null)}
            onFocus={() => setLit(part.label)}
            onBlur={() => setLit(null)}
          >
            <i data-part={at % 4} aria-hidden="true" />
            {part.label} <b>{format(part.value)}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
