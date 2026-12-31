import { useEffect, useState, type CSSProperties } from "react";

import { classes } from "../motion.js";

export type SloshGaugeProps = {
  label: string;
  /** 0 to 1. */
  value: number;
  format?: (value: number) => string;
  tone?: "tint" | "green" | "orange" | "red";
  className?: string;
};

/** Two periods of a wave, so sliding by one period loops seamlessly. */
const WAVE = "M0 10 Q25 0 50 10 T100 10 T150 10 T200 10 V140 H0 Z";

/** A round tank filled with liquid that sloshes when the level changes. */
export function SloshGauge({ label, value, format = (share) => `${Math.round(share * 100)} %`, tone = "tint", className }: SloshGaugeProps) {
  const share = Math.min(1, Math.max(0, value));
  /** Counts the changes, so each one restarts the slosh. */
  const [slosh, setSlosh] = useState({ share, count: 0 });
  useEffect(() => {
    setSlosh((last) => (last.share === share ? last : { share, count: last.count + 1 }));
  }, [share]);
  return (
    <span
      className={classes("fx-tank", className)}
      data-tone={tone}
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(share * 100)}
      aria-valuetext={format(share)}
      style={{ "--fx-share": share } as CSSProperties}
    >
      <span className="fx-tank-liquid" aria-hidden="true">
        <span key={slosh.count} data-slosh={slosh.count > 0 || undefined}>
          {["back", "front"].map((layer) => (
            <svg key={layer} data-layer={layer} viewBox="0 0 200 140" preserveAspectRatio="none">
              <path d={WAVE} />
            </svg>
          ))}
        </span>
      </span>
      <span className="fx-tank-text">{format(share)}</span>
    </span>
  );
}
