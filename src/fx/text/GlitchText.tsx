import { classes } from "../motion.js";

export type GlitchTextProps = {
  children: string;
  /** `always` keeps glitching, `hover` only while pointed at or focused. */
  when?: "always" | "hover";
  className?: string;
};

/** Two shifted colour copies of the text tear apart in slices. */
export function GlitchText({ children, when = "always", className }: GlitchTextProps) {
  return (
    <span className={classes("fx-glitch", `fx-${when}`, className)} data-text={children}>
      {children}
    </span>
  );
}
