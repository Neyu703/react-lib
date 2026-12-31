import { useRef, type CSSProperties } from "react";

import { classes, useInView } from "../motion.js";

export type RollingNumberProps = {
  value: number;
  format?: (value: number) => string;
  className?: string;
};

const DIGITS = "0123456789";

/** Every digit sits on a wheel and rolls to its new place; the other characters stay where they are. */
export function RollingNumber({ value, format = String, className }: RollingNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref);
  const text = format(value);
  return (
    <span ref={ref} className={classes("fx-rolling", className)}>
      <span className="fx-sr">{text}</span>
      <span aria-hidden="true">
        {Array.from(text, (char, at) => {
          const digit = DIGITS.indexOf(char);
          // keyed from the right, so that the ones column stays the ones column when a digit is added
          const key = text.length - at;
          if (digit < 0) return <span key={`c${key}`}>{char}</span>;
          return (
            <span key={key} className="fx-wheel">
              <span style={{ "--fx-digit": seen ? digit : 0, "--fx-delay": `${at * 45}ms` } as CSSProperties}>
                {Array.from(DIGITS, (entry) => (
                  <span key={entry}>{entry}</span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
