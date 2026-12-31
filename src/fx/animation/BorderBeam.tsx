import type { CSSProperties, ReactNode } from "react";

import { classes } from "../motion.js";

export type BorderBeamProps = {
  children: ReactNode;
  /** Seconds for one round. */
  duration?: number;
  /** Width of the lit border in pixels. */
  width?: number;
  className?: string;
};

/** A light that runs around the border of its content. Colour from `--fx-accent`. */
export function BorderBeam({ children, duration = 4, width = 2, className }: BorderBeamProps) {
  return (
    <div
      className={classes("fx-beam", className)}
      style={{ "--fx-duration": `${duration}s`, "--fx-width": `${width}px` } as CSSProperties}
    >
      {children}
    </div>
  );
}
