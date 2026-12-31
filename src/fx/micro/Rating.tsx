import { useId, useState } from "react";

import { classes } from "../motion.js";
import { Star } from "./icons.js";

export type RatingProps = {
  label: string;
  /** 0 means not rated yet. */
  value: number;
  onChange: (value: number) => void;
  /** One word per star, shown while pointing at it; their number sets how many stars there are. */
  captions?: string[];
  disabled?: boolean;
  className?: string;
};

const CAPTIONS = ["Schlecht", "Mäßig", "Okay", "Gut", "Großartig"];

/** Stars that show what you are about to give before you give it. Radio buttons underneath. */
export function Rating({ label, value, onChange, captions = CAPTIONS, disabled, className }: RatingProps) {
  const name = useId();
  const [peek, setPeek] = useState(0);
  const shown = (!disabled && peek) || value;
  return (
    <fieldset
      className={classes("fx-rating", className)}
      disabled={disabled}
      data-peeking={(!disabled && peek > 0) || undefined}
      onPointerLeave={() => setPeek(0)}
    >
      <legend>{label}</legend>
      <span className="fx-rating-stars">
        {captions.map((caption, at) => (
          <label key={caption} data-on={at < shown || undefined} data-top={at + 1 === shown || undefined} onPointerEnter={() => setPeek(at + 1)}>
            <input type="radio" name={name} aria-label={caption} checked={value === at + 1} onChange={() => onChange(at + 1)} />
            <Star />
          </label>
        ))}
      </span>
      <span className="fx-rating-caption" key={shown} aria-hidden="true">
        {captions[shown - 1] ?? "Noch offen"}
      </span>
    </fieldset>
  );
}
