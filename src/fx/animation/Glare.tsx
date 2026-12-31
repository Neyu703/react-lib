import type { HTMLAttributes } from "react";

import { classes } from "../motion.js";

export type GlareProps = HTMLAttributes<HTMLDivElement>;

/** A sheet of light slides across on hover, focus and press. */
export function Glare({ className, children, ...rest }: GlareProps) {
  return (
    <div {...rest} className={classes("fx-glare", className)}>
      {children}
    </div>
  );
}
