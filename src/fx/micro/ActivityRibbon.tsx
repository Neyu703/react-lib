import { useState, type CSSProperties, type KeyboardEvent } from "react";

import { classes } from "../motion.js";

export type ActivityPoint = { label: string; value: number };

export type ActivityRibbonProps = {
  label: string;
  points: ActivityPoint[];
  format?: (value: number) => string;
  className?: string;
};

/** A strip of bars over time that grow in one after another. Point at it or use the arrow keys to read a bar. */
export function ActivityRibbon({ label, points, format = String, className }: ActivityRibbonProps) {
  const [at, setAt] = useState<number | null>(null);
  const last = points.length - 1;
  const top = Math.max(1, ...points.map((point) => point.value));
  const shown = points[at ?? last];
  const text = shown ? `${shown.label}: ${format(shown.value)}` : "Keine Daten";

  const key = (event: KeyboardEvent): void => {
    const from = at ?? last;
    const next = { ArrowLeft: from - 1, ArrowRight: from + 1, Home: 0, End: last }[event.key];
    if (next === undefined || !shown) return;
    event.preventDefault();
    setAt(Math.min(last, Math.max(0, next)));
  };

  return (
    <div className={classes("fx-ribbon", className)}>
      <div className="fx-ribbon-head">
        <span>{label}</span>
        <output>{text}</output>
      </div>
      <div
        className="fx-ribbon-bars"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={Math.max(0, last)}
        aria-valuenow={Math.max(0, at ?? last)}
        aria-valuetext={text}
        data-pointed={at === null ? undefined : true}
        onKeyDown={key}
        onPointerLeave={() => setAt(null)}
        onBlur={() => setAt(null)}
      >
        {points.map((point, index) => (
          <span key={point.label} onPointerEnter={() => setAt(index)} data-active={index === at || undefined}>
            <i style={{ "--fx-share": point.value / top, "--fx-at": index } as CSSProperties} />
          </span>
        ))}
      </div>
    </div>
  );
}
