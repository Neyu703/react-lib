import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

import { classes, reducedMotion } from "../motion.js";

export type ClickSparkProps = {
  children: ReactNode;
  count?: number;
  /** How far the sparks fly, in pixels. */
  reach?: number;
  className?: string;
};

type Burst = { id: number; x: number; y: number };

/** Sparks fly from the point of a press. */
export function ClickSpark({ children, count = 8, reach = 24, className }: ClickSparkProps) {
  const [bursts, setBursts] = useState<Burst[]>([]);
  const next = useRef(0);
  const press = (event: PointerEvent<HTMLSpanElement>): void => {
    if (reducedMotion()) return;
    const box = event.currentTarget.getBoundingClientRect();
    const burst = { id: next.current++, x: event.clientX - box.left, y: event.clientY - box.top };
    setBursts((all) => [...all, burst]);
  };
  return (
    <span className={classes("fx-spark-area", className)} onPointerDown={press}>
      {children}
      {bursts.map((burst) => (
        <span
          key={burst.id}
          className="fx-burst"
          aria-hidden="true"
          style={{ left: burst.x, top: burst.y, "--fx-reach": `${reach}px` } as CSSProperties}
          onAnimationEnd={() => setBursts((all) => all.filter((other) => other.id !== burst.id))}
        >
          {Array.from({ length: count }, (_, at) => (
            <i key={at} style={{ rotate: `${(360 / count) * at}deg` }} />
          ))}
        </span>
      ))}
    </span>
  );
}
