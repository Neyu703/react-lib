import { useEffect, useRef, useState } from "react";

import { animate, classes, reducedMotion, useInView } from "../motion.js";

export type ScrambleTextProps = {
  text: string;
  /** Characters shown until a position is settled. */
  glyphs?: string;
  /** Milliseconds until the whole text stands. */
  duration?: number;
  /** Runs again when the pointer enters. */
  replayOnHover?: boolean;
  className?: string;
};

const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789#%&*+=?";

/** Random characters that settle into the text from left to right. */
export function ScrambleText({ text, glyphs = GLYPHS, duration = 800, replayOnHover, className }: ScrambleTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref);
  const [shown, setShown] = useState(text);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (!seen || reducedMotion()) {
      setShown(text);
      return undefined;
    }
    return animate((elapsed) => {
      const settled = Math.floor((elapsed / duration) * text.length);
      setShown(
        Array.from(text, (char, at) =>
          at < settled || char === " " ? char : glyphs.charAt(Math.floor(Math.random() * glyphs.length)),
        ).join(""),
      );
      return settled < text.length;
    });
  }, [seen, text, glyphs, duration, run]);

  return (
    <span
      ref={ref}
      className={classes("fx-scramble", className)}
      onPointerEnter={replayOnHover ? () => setRun((n) => n + 1) : undefined}
    >
      <span className="fx-sr">{text}</span>
      <span aria-hidden="true">{shown}</span>
    </span>
  );
}
