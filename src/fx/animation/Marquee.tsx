import { Children, type CSSProperties, type ReactNode } from "react";

import { classes } from "../motion.js";

export type MarqueeProps = {
  children: ReactNode;
  /** Seconds for one round. */
  duration?: number;
  reverse?: boolean;
  /** Runs upwards; the box then needs a height. */
  vertical?: boolean;
  pauseOnHover?: boolean;
  className?: string;
};

/** An endless row. The second copy only fills the gap and is hidden from assistive technology. */
export function Marquee({ children, duration = 30, reverse, vertical, pauseOnHover = true, className }: MarqueeProps) {
  const items = Children.toArray(children);
  return (
    <div
      className={classes("fx-marquee", reverse && "fx-reverse", vertical && "fx-vertical", pauseOnHover && "fx-pausable", className)}
      style={{ "--fx-duration": `${duration}s` } as CSSProperties}
    >
      {[false, true].map((copy) => (
        <div key={String(copy)} className="fx-marquee-row" aria-hidden={copy || undefined} inert={copy || undefined}>
          {items}
        </div>
      ))}
    </div>
  );
}
