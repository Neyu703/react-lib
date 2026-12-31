import type { CSSProperties } from "react";

import { classes } from "../motion.js";

export type LatticeLoaderProps = {
  /** What is loading, for screen readers. */
  label?: string;
  /** Dots per side. */
  side?: number;
  /** wave: diagonally across. ripple: outwards from the middle. */
  pattern?: "wave" | "ripple";
  className?: string;
};

/** A grid of dots that light up in a pattern while something loads. */
export function LatticeLoader({ label = "Lädt", side = 4, pattern = "wave", className }: LatticeLoaderProps) {
  const middle = (side - 1) / 2;
  return (
    <span className={classes("fx-lattice", className)} role="status" style={{ "--fx-side": side } as CSSProperties}>
      <span className="fx-sr">{label}</span>
      {Array.from({ length: side * side }, (_, at) => {
        const x = at % side;
        const y = Math.floor(at / side);
        const rank = pattern === "wave" ? x + y : Math.hypot(x - middle, y - middle) * 1.6;
        return <i key={at} aria-hidden="true" style={{ "--fx-rank": rank } as CSSProperties} />;
      })}
    </span>
  );
}
