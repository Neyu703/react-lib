import { useMemo, useRef, type CSSProperties, type ReactNode } from "react";

import { useCanvas } from "../canvas.js";
import { classes } from "../motion.js";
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
  const scene = useMemo(() => TRAIL_SCENES[variant](), [variant]);
  const press = useRef({ down: false, count: 0 });
  const canvas = useCanvas(
    ({ ctx, pointer, still, ...frame }) => {
      // a trail is all movement, so with reduced motion there is nothing to show
      if (still) return;
      if (pointer.down && !press.current.down) press.current.count += 1;
      press.current.down = pointer.down;
      scene({
        ...frame,
        context: ctx,
        pointer: { ...pointer, presses: press.current.count },
        color: getComputedStyle(canvas.current!).color,
      });
    },
    [variant],
  );
  return (
    <div className={classes("fx-trail", `fx-trail-${variant}`, className)}>
      {children}
      <canvas ref={canvas} aria-hidden="true" style={color ? ({ color } as CSSProperties) : undefined} />
    </div>
  );
}
