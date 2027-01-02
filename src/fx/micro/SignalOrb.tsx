import type { CSSProperties } from "react";

import { classes } from "../motion.js";
import { OrbDots, type OrbState } from "./OrbDots.js";

export type SignalOrbProps = {
  state: OrbState;
  /** `blob` is a soft orb, `dots` a swarm of points that moves differently per state. */
  variant?: "blob" | "dots";
  /** Loudness from 0 to 1, for listening and speaking. */
  level?: number;
  label?: string;
  size?: number;
  className?: string;
};

const LABELS = { idle: "Bereit", listening: "Hört zu", thinking: "Denkt nach", searching: "Sucht", speaking: "Spricht" };

/** An orb that shows what an assistant is doing: it breathes, listens, works, searches or speaks. */
export function SignalOrb({ state, variant = "blob", level = 0, label = LABELS[state], size = 96, className }: SignalOrbProps) {
  const loudness = Math.min(1, Math.max(0, level));
  return (
    <span
      className={classes("fx-orb", className)}
      data-state={state}
      data-variant={variant}
      role="status"
      style={{ "--fx-level": loudness, inlineSize: size, blockSize: size } as CSSProperties}
    >
      <span className="fx-sr">{label}</span>
      {variant === "dots" ? (
        <OrbDots state={state} level={loudness} />
      ) : (
        <>
          <i aria-hidden="true" />
          <i aria-hidden="true" />
          <i aria-hidden="true" />
        </>
      )}
    </span>
  );
}
