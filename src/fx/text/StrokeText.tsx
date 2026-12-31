import { useRef } from "react";

import { classes, useInView } from "../motion.js";

export type StrokeTextProps = {
  text: string;
  className?: string;
};

/** The outline of the letters draws itself, then the colour flows in. */
export function StrokeText({ text, className }: StrokeTextProps) {
  const ref = useRef<SVGSVGElement>(null);
  const seen = useInView(ref);
  const width = Math.max(1, Array.from(text).length) * 62;
  return (
    <svg
      ref={ref}
      className={classes("fx-stroke", seen && "fx-in", className)}
      viewBox={`0 0 ${width} 110`}
      role="img"
      aria-label={text}
    >
      <text x="50%" y="82" textAnchor="middle" textLength={width - 8} lengthAdjust="spacingAndGlyphs">
        {text}
      </text>
    </svg>
  );
}
