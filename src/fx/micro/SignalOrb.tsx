import type { CSSProperties } from "react";

import { classes } from "../motion.js";

export type SignalOrbProps = {
  state: "idle" | "listening" | "thinking" | "speaking";
  /** Loudness from 0 to 1, for listening and speaking. */
  level?: number;
  label?: string;
  size?: number;
  className?: string;
};

const LABELS = { idle: "Bereit", listening: "Hört zu", thinking: "Denkt nach", speaking: "Spricht" };

/** A soft orb that shows what an assistant is doing: it breathes, listens, swirls or pulses. */
export function SignalOrb({ state, level = 0, label = LABELS[state], size = 96, className }: SignalOrbProps) {
  return (
    <span
      className={classes("fx-orb", className)}
      data-state={state}
      role="status"
      style={{ "--fx-level": Math.min(1, Math.max(0, level)), inlineSize: size, blockSize: size } as CSSProperties}
    >
      <span className="fx-sr">{label}</span>
      <i aria-hidden="true" />
      <i aria-hidden="true" />
      <i aria-hidden="true" />
    </span>
  );
}
