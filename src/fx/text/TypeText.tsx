import { useEffect, useState } from "react";

import { classes, reducedMotion } from "../motion.js";

export type TypeTextProps = {
  /** One phrase is typed once; several are typed, erased and followed by the next. */
  phrases: readonly string[];
  /** Milliseconds per character. */
  speed?: number;
  /** How long a finished phrase stays. */
  hold?: number;
  caret?: boolean;
  className?: string;
};

export function TypeText({ phrases, speed = 60, hold = 1400, caret = true, className }: TypeTextProps) {
  const [state, setState] = useState({ phrase: 0, length: 0, erasing: false });
  const still = reducedMotion();
  const full = phrases[state.phrase % Math.max(1, phrases.length)] ?? "";
  const characters = Array.from(full);
  const done = !state.erasing && state.length >= characters.length;
  const finished = done && phrases.length < 2;

  useEffect(() => {
    if (still || finished) return undefined;
    const delay = done ? hold : state.erasing ? speed / 2 : speed;
    const timer = setTimeout(() => {
      setState(({ phrase, length, erasing }) => {
        if (done) return { phrase, length, erasing: true };
        if (erasing && length === 0) return { phrase: phrase + 1, length: 0, erasing: false };
        return { phrase, length: length + (erasing ? -1 : 1), erasing };
      });
    }, delay);
    return () => clearTimeout(timer);
  }, [state, still, finished, done, hold, speed]);

  return (
    <span className={classes("fx-type", className)}>
      <span className="fx-sr">{phrases.join(", ")}</span>
      <span aria-hidden="true">
        {still ? full : characters.slice(0, state.length).join("")}
        {caret && !still && <span className="fx-caret" />}
      </span>
    </span>
  );
}
