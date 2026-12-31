import type { ReactNode } from "react";

import { classes } from "../motion.js";

export type ShimmerTextProps = {
  children: ReactNode;
  /** `shine`: a light runs over the text. `gradient`: the colours wander. `glow`: a tube that breathes. */
  variant?: "shine" | "gradient" | "glow";
  className?: string;
};

/** Colours and speed come from `--fx-color`, `--fx-accent` and `--fx-duration`. */
export function ShimmerText({ children, variant = "shine", className }: ShimmerTextProps) {
  return <span className={classes("fx-shimmer", `fx-${variant}`, className)}>{children}</span>;
}
