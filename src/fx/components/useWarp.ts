import { type RefObject, useEffect, useRef } from "react";

import { animate, reducedMotion } from "../motion.js";

/** Strongest displacement in px, reached halfway through a change. */
const PEAK = 110;
const DURATION_MS = 640;

/**
 * Bends the pixels of `target` through an SVG displacement map: once on every change of `step`, and as far as a drag
 * goes. `map` is the feDisplacementMap of the filter `id`.
 */
export function useWarp(
  enabled: boolean,
  id: string,
  step: number,
  drag: number,
  target: RefObject<HTMLElement | null>,
  map: RefObject<SVGFEDisplacementMapElement | null>,
): void {
  const previous = useRef(step);

  const apply = (value: number): void => {
    map.current!.setAttribute("scale", value.toFixed(1));
    // The filter costs a repaint and softens text, so it is only on while something moves
    target.current!.style.filter = value ? `url(#${id})` : "";
  };

  useEffect(() => {
    const changed = previous.current !== step;
    previous.current = step;
    if (!enabled || reducedMotion()) return undefined;
    if (drag !== 0) {
      apply(Math.min(1, Math.abs(drag)) * PEAK);
      return undefined;
    }
    if (!changed) {
      apply(0);
      return undefined;
    }
    return animate((elapsed) => {
      const done = Math.min(1, elapsed / DURATION_MS);
      apply(done < 1 ? Math.sin(Math.PI * done) * PEAK : 0);
      return done < 1;
    });
  }, [enabled, step, drag]);
}
