import { useState, type CSSProperties } from "react";

import { classes } from "../motion.js";
import { Bell, Heart, Star } from "./icons.js";

export type ToggleBurstProps = {
  pressed: boolean;
  onChange: (pressed: boolean) => void;
  /** Accessible name, the same in both states. */
  label: string;
  kind?: "heart" | "bell" | "star";
  /** Shown beside the icon, e.g. the number of likes. */
  count?: number;
  disabled?: boolean;
  className?: string;
};

const ICONS = { heart: Heart, bell: Bell, star: Star };
const SPARKS = 7;

/** A toggle that celebrates being switched on: the heart beats, the bell rings, the star turns, dots fly off. */
export function ToggleBurst({ pressed, onChange, label, kind = "heart", count, disabled, className }: ToggleBurstProps) {
  /** Counts the presses that switched on, so each one restarts the animation and loading stays quiet. */
  const [burst, setBurst] = useState(0);
  const Icon = ICONS[kind];
  return (
    <button
      type="button"
      className={classes("fx-toggle fx-plain", className)}
      data-kind={kind}
      aria-pressed={pressed}
      aria-label={count === undefined ? label : `${label}, ${count}`}
      title={label}
      disabled={disabled}
      onClick={() => {
        if (!pressed) setBurst(burst + 1);
        onChange(!pressed);
      }}
    >
      <span className="fx-toggle-icon" key={burst} data-burst={(pressed && burst > 0) || undefined}>
        <Icon />
        {pressed && burst > 0 ? (
          <span className="fx-toggle-sparks" aria-hidden="true">
            {Array.from({ length: SPARKS }, (_, at) => (
              <i key={at} style={{ "--fx-turn": `${(360 / SPARKS) * at}deg` } as CSSProperties} />
            ))}
          </span>
        ) : null}
      </span>
      {count === undefined ? null : (
        <span className="fx-toggle-count" key={count} aria-hidden="true">
          {count}
        </span>
      )}
    </button>
  );
}
