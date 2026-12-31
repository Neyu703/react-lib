import type { PointerEvent, ReactNode } from "react";

import { classes } from "../motion.js";

export type BlurShapeProps = {
  children?: ReactNode;
  shape?: "circle" | "rounded" | "triangle";
  className?: string;
};

const SHAPES = {
  circle: <circle cx="50" cy="50" r="42" />,
  rounded: <rect x="10" y="10" width="80" height="80" rx="18" />,
  triangle: <path d="M50 10 92 84H8Z" />,
};

/** An outline that is soft everywhere except around the pointer, where it comes into focus. */
export function BlurShape({ children, shape = "circle", className }: BlurShapeProps) {
  const move = (event: PointerEvent<HTMLDivElement>): void => {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--fx-x", `${event.clientX - box.left}px`);
    event.currentTarget.style.setProperty("--fx-y", `${event.clientY - box.top}px`);
  };
  return (
    <div className={classes("fx-blur-shape", className)} onPointerMove={move} onPointerDown={move}>
      {["fx-soft", "fx-sharp"].map((layer) => (
        <svg key={layer} className={layer} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
          {SHAPES[shape]}
        </svg>
      ))}
      <div>{children}</div>
    </div>
  );
}
