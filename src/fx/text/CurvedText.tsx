import { useEffect, useId, useRef } from "react";

import { classes, reducedMotion } from "../motion.js";

export type CurvedTextProps = {
  text: string;
  /** Height of the arc in view box units; negative bends upwards. */
  bend?: number;
  /** View box units per second. */
  speed?: number;
  className?: string;
};

/** An endless line of text that runs along a curve. It can be grabbed and flung. */
export function CurvedText({ text, bend = 60, speed = 60, className }: CurvedTextProps) {
  const id = useId();
  const path = useRef<SVGTextPathElement>(null);
  const drag = useRef({ offset: 0, velocity: 0, x: 0, held: false });
  const unit = `${text} \u2022 `;
  const width = Math.max(1, unit.length * 24);

  useEffect(() => {
    if (reducedMotion()) return undefined;
    let previous: number | undefined;
    let id = requestAnimationFrame(function step(now) {
      const delta = previous === undefined ? 0 : Math.min(0.05, (now - previous) / 1000);
      previous = now;
      const state = drag.current;
      if (!state.held) {
        // the fling decays back into the cruising speed
        state.velocity += (-speed - state.velocity) * Math.min(1, delta * 2);
        state.offset += state.velocity * delta;
      }
      const offset = ((state.offset % width) + width) % width;
      path.current?.setAttribute("startOffset", String(offset - width));
      id = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(id);
  }, [speed, width]);

  return (
    <svg
      className={classes("fx-curved", className)}
      viewBox={`0 0 1000 ${120 + Math.abs(bend)}`}
      role="img"
      aria-label={text}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current.held = true;
        drag.current.x = event.clientX;
        drag.current.velocity = 0;
      }}
      onPointerMove={(event) => {
        const state = drag.current;
        if (!state.held) return;
        const moved = event.clientX - state.x;
        state.x = event.clientX;
        state.offset += moved;
        state.velocity = moved * 30;
      }}
      onPointerUp={() => (drag.current.held = false)}
      onPointerCancel={() => (drag.current.held = false)}
    >
      <path id={id} d={`M-100 ${70 + Math.max(0, -bend)} Q500 ${70 + Math.max(0, -bend) + bend * 2} 1100 ${70 + Math.max(0, -bend)}`} fill="none" />
      <text>
        <textPath ref={path} href={`#${id}`}>
          {unit.repeat(Math.ceil(2400 / width) + 1)}
        </textPath>
      </text>
    </svg>
  );
}
