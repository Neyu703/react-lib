import type { CSSProperties, ReactNode } from "react";

import { classes } from "../motion.js";

export type VoiceGlowProps = {
  /** Current loudness from 0 to 1; your recorder measures it, this never touches the microphone. */
  level?: number;
  /** The light is out while false. */
  active?: boolean;
  /** The input field, e.g. a PromptBar. */
  children: ReactNode;
  className?: string;
};

/** A light at the lower edge of an input field that rises with the voice. */
export function VoiceGlow({ level = 0, active = false, children, className }: VoiceGlowProps) {
  return (
    <div
      className={classes("fx-voiceglow", className)}
      data-active={active || undefined}
      style={{ "--fx-level": Math.min(1, Math.max(0, level)) } as CSSProperties}
    >
      {children}
      <span className="fx-voiceglow-light" aria-hidden="true">
        <i />
      </span>
    </div>
  );
}
