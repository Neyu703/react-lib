import { useEffect, useState } from "react";

import { classes, reducedMotion } from "../motion.js";

export type RotatingWordsProps = {
  words: readonly string[];
  /** Milliseconds a word stays. */
  hold?: number;
  className?: string;
};

/** One word replaces the other: the old one leaves upwards while the new one rises. The width is that of the longest word. */
export function RotatingWords({ words, hold = 2000, className }: RotatingWordsProps) {
  const [index, setIndex] = useState(0);
  const count = words.length;
  useEffect(() => {
    if (count < 2 || reducedMotion()) return undefined;
    const timer = setInterval(() => setIndex((at) => (at + 1) % count), hold);
    return () => clearInterval(timer);
  }, [count, hold]);
  const current = index % Math.max(1, count);
  const previous = (current - 1 + count) % Math.max(1, count);
  return (
    <span className={classes("fx-rotate", className)}>
      <span className="fx-sr">{words.join(", ")}</span>
      {words.map((word, at) => (
        <span
          key={word}
          aria-hidden="true"
          className={classes(at === current && "fx-current", at === previous && at !== current && "fx-gone")}
        >
          {Array.from(word, (char, position) => (
            <span key={position} style={{ transitionDelay: `${position * 22}ms` }}>
              {char === " " ? "\u00a0" : char}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}
