import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

import { classes, reducedMotion } from "../motion.js";

export type ScrollExpandProps = {
  children: ReactNode;
  /** Size at the start, as a share of the full size. */
  from?: number;
  className?: string;
};

/** The content opens up to its full size while it scrolls into view, and closes on the way back. */
export function ScrollExpand({ children, from = 0.75, className }: ScrollExpandProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current!;
    let frame = 0;
    const measure = (): void => {
      frame = 0;
      const box = element.getBoundingClientRect();
      // full once the top has travelled from the bottom edge to the middle of the window
      const travelled = (window.innerHeight - box.top) / (window.innerHeight / 2 || 1);
      const progress = reducedMotion() ? 1 : Math.min(1, Math.max(0, travelled));
      element.style.setProperty("--fx-progress", progress.toFixed(3));
    };
    const schedule = (): void => {
      frame ||= requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", schedule, { capture: true, passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule, { capture: true });
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return (
    <div ref={ref} className={classes("fx-expand", className)} style={{ "--fx-from": from } as CSSProperties}>
      <div>{children}</div>
    </div>
  );
}
