import { useRef, type CSSProperties, type ReactNode } from "react";

import { classes, useInView } from "../motion.js";

export type RevealProps = {
  children: ReactNode;
  /** Where the content comes from. */
  from?: "below" | "left" | "right" | "scale" | "blur" | "halftone" | "wipe";
  /** Delay in milliseconds. */
  delay?: number;
  className?: string;
};

/** Fades its content in once it is on screen. */
export function Reveal({ children, from = "below", delay = 0, className }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref);
  return (
    <div
      ref={ref}
      className={classes("fx-reveal", `fx-from-${from}`, seen && "fx-in", className)}
      style={{ "--fx-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}
