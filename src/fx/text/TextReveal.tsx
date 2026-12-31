import { useRef, type CSSProperties } from "react";

import { classes, useInView } from "../motion.js";

export type TextRevealProps = {
  text: string;
  /** What comes in one after the other. */
  by?: "char" | "word";
  variant?: "rise" | "blur" | "flip";
  /** Delay between two parts in milliseconds. */
  stagger?: number;
  className?: string;
};

/** Text that comes in part by part once it is on screen. Screen readers get the plain sentence. */
export function TextReveal({ text, by = "word", variant = "rise", stagger = 40, className }: TextRevealProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref);
  let index = 0;
  return (
    <span ref={ref} className={classes("fx-reveal-text", `fx-${variant}`, seen && "fx-in", className)}>
      <span className="fx-sr">{text}</span>
      <span aria-hidden="true">
        {text.split(/(\s+)/).map((word, at) =>
          /^\s*$/.test(word) ? (
            word
          ) : (
            <span key={at} className="fx-word">
              {(by === "char" ? Array.from(word) : [word]).map((part) => (
                <span key={index} className="fx-part" style={{ "--fx-delay": `${index++ * stagger}ms` } as CSSProperties}>
                  {part}
                </span>
              ))}
            </span>
          ),
        )}
      </span>
    </span>
  );
}
