import type { ReactNode } from "react";

import { classes } from "../motion.js";

export type RefineFrameProps = {
  children: ReactNode;
  /** True while the content is being rewritten. */
  busy: boolean;
  label?: string;
  className?: string;
};

/** A frame around something an assistant is working on: a light circles it, then it settles with a flash. */
export function RefineFrame({ children, busy, label = "Wird überarbeitet", className }: RefineFrameProps) {
  return (
    <div className={classes("fx-refine", className)} data-busy={busy || undefined} aria-busy={busy}>
      <div className="fx-refine-content">{children}</div>
      <span className="fx-sr" role="status">
        {busy ? label : ""}
      </span>
    </div>
  );
}
