import { useRef, type CSSProperties, type ReactNode } from "react";

import { useCanvasScene } from "./canvas.js";
import { classes } from "./motion.js";
import { TRAIL_SCENES, type TrailVariant } from "./trailScenes.js";

export type CursorTrailProps = {
  children?: ReactNode;
  variant?: TrailVariant;
  /** Any CSS colour; without one `--fx-accent`. `splash` brings its own hues. */
  color?: string;
  className?: string;
};

/**
 * An area whose pointer or finger leaves something behind. The drawing lies on top, takes no clicks
 * and stays off with reduced motion.
 */
export function CursorTrail({ children, variant = "blob", color, className }: CursorTrailProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useCanvasScene(canvas, TRAIL_SCENES[variant], variant);
  return (
    <div className={classes("fx-trail", `fx-trail-${variant}`, className)}>
      {children}
      <canvas ref={canvas} aria-hidden="true" style={color ? ({ color } as CSSProperties) : undefined} />
    </div>
  );
}
