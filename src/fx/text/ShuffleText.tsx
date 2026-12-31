import { useRef, useState, type CSSProperties } from "react";

import { classes, useInView } from "../motion.js";

export type ShuffleTextProps = {
  text: string;
  /** Letters that pass by in each window before the right one stays. */
  turns?: number;
  /** Slides through again when the pointer enters. */
  replayOnHover?: boolean;
  className?: string;
};

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** Every letter has its own window in which other letters slide past until it arrives. */
export function ShuffleText({ text, turns = 4, replayOnHover, className }: ShuffleTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref);
  const [run, setRun] = useState(0);
  return (
    <span
      ref={ref}
      className={classes("fx-shuffle", seen && "fx-in", className)}
      onPointerEnter={replayOnHover ? () => setRun(run + 1) : undefined}
    >
      <span className="fx-sr">{text}</span>
      {Array.from(text, (char, at) => (
        <span key={`${run}-${at}`} className="fx-shuffle-window" aria-hidden="true">
          {/* the real letter keeps the width, the strip slides above it */}
          <span>{char === " " ? "\u00a0" : char}</span>
          {char !== " " && (
            <span style={{ "--fx-turns": turns, "--fx-delay": `${at * 45}ms` } as CSSProperties}>
              {Array.from({ length: turns }, (_, turn) => (
                <span key={turn}>{LETTERS.charAt((at * 7 + turn * 11 + 3) % LETTERS.length)}</span>
              ))}
              <span>{char}</span>
            </span>
          )}
        </span>
      ))}
    </span>
  );
}
