import { useRef, type PointerEvent, type ReactNode } from "react";

import { classes, reducedMotion } from "../motion.js";

export type MagnetProps = {
  children: ReactNode;
  /** Share of the distance to the pointer the content follows. */
  strength?: number;
  className?: string;
};

/** The content leans towards a mouse pointer and springs back. Touch is left alone. */
export function Magnet({ children, strength = 0.3, className }: MagnetProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const move = (event: PointerEvent<HTMLSpanElement>): void => {
    if (event.pointerType !== "mouse" || reducedMotion()) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left - box.width / 2) * strength;
    const y = (event.clientY - box.top - box.height / 2) * strength;
    ref.current!.style.translate = `${x}px ${y}px`;
  };
  return (
    <span
      className={classes("fx-magnet", className)}
      onPointerMove={move}
      onPointerLeave={() => (ref.current!.style.translate = "")}
    >
      <span ref={ref}>{children}</span>
    </span>
  );
}
