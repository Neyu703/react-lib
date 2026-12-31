import { useEffect, useState } from "react";

import { classes, reducedMotion } from "../motion.js";

export type SplitFlapProps = {
  text: string;
  /** Number of tiles, shorter texts are filled with blanks. */
  length?: number;
  /** Milliseconds per flip. */
  speed?: number;
  className?: string;
};

const DRUM = " ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ0123456789.:-!?";

/** A departure board: every tile flips through the drum until it shows its character. */
export function SplitFlap({ text, length = text.length, speed = 55, className }: SplitFlapProps) {
  const target = Array.from(text.toUpperCase().padEnd(length).slice(0, length));
  const goal = target.join("");
  const [shown, setShown] = useState("");
  const still = reducedMotion();
  const current = Array.from(shown.padEnd(length).slice(0, length));
  const settled = current.join("") === goal;

  useEffect(() => {
    if (still || settled) return undefined;
    const timer = setTimeout(() => {
      setShown((value) =>
        Array.from(goal, (wanted, at) => {
          const have = value.padEnd(length).charAt(at);
          if (have === wanted) return have;
          // a character the drum does not carry appears at once
          return DRUM.includes(wanted) ? DRUM.charAt((DRUM.indexOf(have) + 1) % DRUM.length) : wanted;
        }).join(""),
      );
    }, speed);
    return () => clearTimeout(timer);
  }, [shown, goal, speed, still, settled]);

  return (
    <span className={classes("fx-flap", className)}>
      <span className="fx-sr">{text}</span>
      {(still ? target : current).map((char, at) => (
        <span key={at} className="fx-tile" aria-hidden="true">
          <span key={char}>{char}</span>
        </span>
      ))}
    </span>
  );
}
