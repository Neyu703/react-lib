import { useId } from "react";

import { classes } from "../motion.js";

export type CircleTextProps = {
  /** Runs once around the circle. */
  text: string;
  /** Diameter in pixels. */
  size?: number;
  /** Seconds for one turn. */
  duration?: number;
  className?: string;
};

/** Text on a turning circle; pointing at it slows it down. */
export function CircleText({ text, size = 160, duration = 14, className }: CircleTextProps) {
  const id = useId();
  return (
    <svg
      className={classes("fx-circle-text", className)}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label={text}
      style={{ animationDuration: `${duration}s` }}
    >
      <path id={id} d="M50 50m-38 0a38 38 0 1 1 76 0a38 38 0 1 1 -76 0" fill="none" />
      <text>
        <textPath href={`#${id}`} textLength="236" lengthAdjust="spacing">
          {text}
        </textPath>
      </text>
    </svg>
  );
}
