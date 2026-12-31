import { classes } from "../motion.js";

export type GrainProps = {
  opacity?: number;
  /** Whether the grain flickers like film. */
  animated?: boolean;
  className?: string;
};

/** Film grain over a positioned box. It takes no clicks. */
export function Grain({ opacity = 0.2, animated = true, className }: GrainProps) {
  return (
    <span
      className={classes("fx-grain", animated && "fx-live", className)}
      aria-hidden="true"
      style={{ opacity }}
    />
  );
}
