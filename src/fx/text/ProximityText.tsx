import { useRef, type PointerEvent } from "react";

import { classes, reducedMotion } from "../motion.js";

export type ProximityTextProps = {
  text: string;
  /** How far the pointer reaches, in pixels. */
  radius?: number;
  className?: string;
};

/**
 * Characters swell towards the pointer. `--fx-near` (0 to 1) on each of them drives weight, size and colour;
 * with a variable font the weight flows, otherwise it steps.
 */
export function ProximityText({ text, radius = 110, className }: ProximityTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const paint = (x: number | null, y: number): void => {
    for (const char of ref.current!.querySelectorAll<HTMLElement>(".fx-char")) {
      const box = char.getBoundingClientRect();
      const distance = x === null ? radius : Math.hypot(x - box.left - box.width / 2, y - box.top - box.height / 2);
      char.style.setProperty("--fx-near", Math.max(0, 1 - distance / radius).toFixed(3));
    }
  };
  return (
    <span
      ref={ref}
      className={classes("fx-proximity", className)}
      onPointerMove={(event: PointerEvent) => !reducedMotion() && paint(event.clientX, event.clientY)}
      onPointerLeave={() => paint(null, 0)}
    >
      <span className="fx-sr">{text}</span>
      <span aria-hidden="true">
        {Array.from(text, (char, at) => (
          <span key={at} className="fx-char">
            {char === " " ? "\u00a0" : char}
          </span>
        ))}
      </span>
    </span>
  );
}
