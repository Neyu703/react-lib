import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { classes, reducedMotion } from "../motion.js";

export type FocusWordsProps = {
  text: string;
  /** Milliseconds the frame rests on a word. */
  hold?: number;
  className?: string;
};

/** A frame glides from word to word; the rest of the sentence steps out of focus. Pointing at a word takes it over. */
export function FocusWords({ text, hold = 1600, className }: FocusWordsProps) {
  const words = text.split(/\s+/).filter(Boolean);
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  const box = useRef<HTMLSpanElement>(null);
  const frame = useRef<HTMLSpanElement>(null);
  const current = index % Math.max(1, words.length);

  useEffect(() => {
    if (held || reducedMotion()) return undefined;
    const timer = setInterval(() => setIndex((at) => at + 1), hold);
    return () => clearInterval(timer);
  }, [held, hold]);

  useLayoutEffect(() => {
    const word = box.current!.querySelectorAll<HTMLElement>(".fx-focus-word")[current];
    if (!word) return;
    const style = frame.current!.style;
    style.translate = `${word.offsetLeft}px ${word.offsetTop}px`;
    style.width = `${word.offsetWidth}px`;
    style.height = `${word.offsetHeight}px`;
  }, [current, text]);

  return (
    <span ref={box} className={classes("fx-focus-words", className)} onPointerLeave={() => setHeld(false)}>
      <span className="fx-sr">{text}</span>
      {words.map((word, at) => (
        <span
          key={at}
          aria-hidden="true"
          className={classes("fx-focus-word", at === current && "fx-current")}
          onPointerEnter={() => {
            setHeld(true);
            setIndex(at);
          }}
        >
          {word}
        </span>
      ))}
      <span ref={frame} className="fx-focus-frame" aria-hidden="true" />
    </span>
  );
}
