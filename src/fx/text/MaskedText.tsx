import type { CSSProperties, ReactNode } from "react";

import { classes } from "../motion.js";

export type MaskedTextProps = {
  children: ReactNode;
  /** A picture that shows through the letters; without it moving colour fields do. */
  image?: string;
  className?: string;
};

/** A heading whose letters are a window onto a slowly moving picture. */
export function MaskedText({ children, image, className }: MaskedTextProps) {
  return (
    <span
      className={classes("fx-masked", className)}
      style={image ? ({ "--fx-image": `url("${image}")` } as CSSProperties) : undefined}
    >
      {children}
    </span>
  );
}
