import { useEffect, useRef } from "react";

import { classes, reducedMotion } from "../motion.js";

export type VelocityRowsProps = {
  /** One endless row per entry; neighbours run in opposite directions. */
  rows: readonly string[];
  /** Pixels per second while the page rests. */
  speed?: number;
  className?: string;
};

const WHEEL_GAIN = 6;

/** Big lines of text that drift and speed up and lean with the scroll velocity. */
export function VelocityRows({ rows, speed = 50, className }: VelocityRowsProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (reducedMotion()) return undefined;
    let boost = 0;
    let offset = 0;
    let previous: number | undefined;
    let last = window.scrollY;
    const scrolled = (): void => {
      boost += (window.scrollY - last) * WHEEL_GAIN;
      last = window.scrollY;
    };
    window.addEventListener("scroll", scrolled, { passive: true });
    let id = requestAnimationFrame(function step(now) {
      const delta = previous === undefined ? 0 : Math.min(0.05, (now - previous) / 1000);
      previous = now;
      boost *= Math.exp(-delta * 4);
      offset += (speed + Math.abs(boost)) * delta * Math.sign(boost || 1);
      ref.current!.querySelectorAll<HTMLElement>(".fx-velocity-row").forEach((row, at) => {
        const half = row.scrollWidth / 2 || 1;
        const move = (((at % 2 ? offset : -offset) % half) - half) % half;
        row.style.transform = `translate3d(${move}px,0,0) skewX(${Math.max(-12, Math.min(12, -boost / 60))}deg)`;
      });
      id = requestAnimationFrame(step);
    });
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("scroll", scrolled);
    };
  }, [speed]);
  return (
    <div ref={ref} className={classes("fx-velocity", className)}>
      {rows.map((row, at) => (
        <div key={at} className="fx-velocity-row">
          <span>{`${row} `.repeat(4)}</span>
          <span aria-hidden="true">{`${row} `.repeat(4)}</span>
        </div>
      ))}
    </div>
  );
}
