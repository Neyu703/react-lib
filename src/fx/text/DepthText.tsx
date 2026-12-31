import type { CSSProperties, PointerEvent } from "react";

import { classes, reducedMotion } from "../motion.js";

export type DepthTextProps = {
  text: string;
  /** Number of layers behind the face. */
  layers?: number;
  /** `block`: one solid extrusion. `echo`: separated outlines. */
  variant?: "block" | "echo";
  className?: string;
};

/** Text with depth that turns with the pointer. */
export function DepthText({ text, layers = 10, variant = "block", className }: DepthTextProps) {
  const move = (event: PointerEvent<HTMLSpanElement>): void => {
    if (reducedMotion()) return;
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--fx-x", ((event.clientX - box.left) / (box.width || 1) - 0.5).toFixed(3));
    event.currentTarget.style.setProperty("--fx-y", ((event.clientY - box.top) / (box.height || 1) - 0.5).toFixed(3));
  };
  return (
    <span
      className={classes("fx-depth", `fx-${variant}`, className)}
      onPointerMove={move}
      onPointerLeave={(event) => event.currentTarget.removeAttribute("style")}
    >
      <span className="fx-sr">{text}</span>
      {Array.from({ length: layers + 1 }, (_, at) => (
        <span key={at} aria-hidden="true" style={{ "--fx-layer": layers - at, "--fx-of": layers } as CSSProperties}>
          {text}
        </span>
      ))}
    </span>
  );
}
