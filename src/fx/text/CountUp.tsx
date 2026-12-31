import { useEffect, useRef, useState } from "react";

import { animate, classes, reducedMotion, useInView } from "../motion.js";

export type CountUpProps = {
  value: number;
  /** Duration in milliseconds. */
  duration?: number;
  format?: (value: number) => string;
  className?: string;
};

const whole = (value: number): string => String(Math.round(value));

/** A number that counts to its value; a later change counts on from what is shown. */
export function CountUp({ value, duration = 900, format = whole, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref);
  const [shown, setShown] = useState(0);
  const current = useRef(0);

  useEffect(() => {
    if (!seen) return undefined;
    const from = current.current;
    const still = reducedMotion();
    return animate((elapsed) => {
      const progress = still || duration <= 0 ? 1 : Math.min(1, elapsed / duration);
      current.current = from + (value - from) * (1 - (1 - progress) ** 3);
      setShown(current.current);
      return progress < 1;
    });
  }, [seen, value, duration]);

  return (
    <span ref={ref} className={classes("fx-count", className)}>
      <span className="fx-sr">{format(value)}</span>
      <span aria-hidden="true">{format(shown)}</span>
    </span>
  );
}
