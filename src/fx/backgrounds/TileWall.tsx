import { type CSSProperties, type PointerEvent, type ReactNode } from "react";

import { classes } from "../motion.js";

export type TileWallProps = {
  /** Your own cards, dealt out over the rows. */
  items: readonly ReactNode[];
  rows?: number;
  /** Seconds one row needs to pass once. */
  duration?: number;
  /** Slant of the wall in degrees. */
  tilt?: number;
  className?: string;
};

/**
 * A slanted wall of cards: the rows drift against each other and give way to the pointer. It
 * holds still while something inside has the focus and with reduced motion.
 */
export function TileWall({ items, rows = 3, duration = 40, tilt = -12, className }: TileWallProps) {
  const follow = (event: PointerEvent<HTMLDivElement>): void => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = box.width ? (event.clientX - box.left) / box.width - 0.5 : 0;
    event.currentTarget.style.setProperty("--fx-wall-x", x.toFixed(3));
  };
  const lines = Array.from({ length: Math.max(1, rows) }, (_, row) =>
    items.filter((_item, index) => index % Math.max(1, rows) === row),
  );
  const style = { "--fx-wall-tilt": `${tilt}deg`, "--fx-wall-time": `${duration}s` } as CSSProperties;

  return (
    <div
      className={classes("fx-wall", className)}
      style={style}
      onPointerMove={follow}
      onPointerLeave={(event) => event.currentTarget.style.removeProperty("--fx-wall-x")}
    >
      <div className="fx-wall-plane">
        {lines.map((line, row) => (
          <div key={row} className="fx-wall-row">
            <div className="fx-wall-track">
              {/* the second set closes the loop and is for the eye only */}
              {[false, true].map((copy) => (
                <ul key={String(copy)} aria-hidden={copy || undefined} inert={copy || undefined}>
                  {line.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
