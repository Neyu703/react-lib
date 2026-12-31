import { useEffect, useId, useState } from "react";

import { classes } from "../motion.js";
import { Chevron } from "./icons.js";

export type ThoughtLineProps = {
  /** The steps so far, the last one is the current. */
  steps: string[];
  /** While true the current step shimmers and the seconds count up. */
  thinking: boolean;
  doneLabel?: (seconds: number) => string;
  className?: string;
};

/** One line that tells what an assistant is thinking about; it opens to show the whole way. */
export function ThoughtLine({ steps, thinking, doneLabel = (seconds) => `${seconds} s nachgedacht`, className }: ThoughtLineProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!thinking) return undefined;
    const start = performance.now();
    setSeconds(0);
    const timer = setInterval(() => setSeconds(Math.floor((performance.now() - start) / 1000)), 250);
    return () => clearInterval(timer);
  }, [thinking]);

  const line = thinking ? (steps[steps.length - 1] ?? "Denkt nach") : doneLabel(seconds);
  return (
    <div className={classes("fx-thought", className)} data-thinking={thinking || undefined} data-open={open || undefined}>
      <button type="button" className="fx-plain" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <span className="fx-thought-line" key={line} aria-live="polite">
          {line}
        </span>
        {thinking ? <span className="fx-thought-time">{seconds} s</span> : null}
        <Chevron />
      </button>
      <div className="fx-thought-more" id={id} inert={!open}>
        <ol>
          {steps.map((step, at) => (
            <li key={`${at}-${step}`} data-current={(thinking && at === steps.length - 1) || undefined}>
              {step}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
