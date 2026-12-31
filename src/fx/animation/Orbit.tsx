import { Children, type CSSProperties, type ReactNode } from "react";

import { classes } from "../motion.js";

export type OrbitProps = {
  /** What circles around. */
  children: ReactNode;
  /** What stands in the middle. */
  center?: ReactNode;
  /** Radius in pixels. */
  radius?: number;
  /** Seconds for one round. */
  duration?: number;
  /** Degrees the ring is tipped back, so it reads as an orbit in space. */
  tip?: number;
  reverse?: boolean;
  className?: string;
};

/** Items that circle a centre and stay upright. Hover and focus hold them still. */
export function Orbit({
  children,
  center,
  radius = 90,
  duration = 20,
  tip = 0,
  reverse,
  className,
}: OrbitProps) {
  const items = Children.toArray(children);
  return (
    <div
      className={classes("fx-orbit", reverse && "fx-reverse", className)}
      style={
        {
          "--fx-radius": `${radius}px`,
          "--fx-duration": `${duration}s`,
          "--fx-tip": `${tip}deg`,
        } as CSSProperties
      }
    >
      <div className="fx-orbit-center">{center}</div>
      <div className="fx-orbit-ring">
        {items.map((item, at) => (
          <div
            key={at}
            className="fx-orbit-item"
            style={{ "--fx-delay": `${(-duration * at) / items.length}s` } as CSSProperties}
          >
            <span>{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
