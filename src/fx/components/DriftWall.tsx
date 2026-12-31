import type { CSSProperties } from "react";

import { classes } from "../motion.js";
import type { Slide } from "./Carousel.js";

export type DriftWallProps = {
  label: string;
  items: readonly Slide[];
  columns?: number;
  /** Seconds for one round of a column. */
  duration?: number;
  /** Lays the wall back in perspective, like posters flying past. */
  tilted?: boolean;
  className?: string;
};

/** Columns of pictures drifting past each other, up and down in turns. Rests under the pointer. */
export function DriftWall({ label, items, columns = 3, duration = 30, tilted, className }: DriftWallProps) {
  const lanes = Array.from({ length: columns }, (_, lane) => items.filter((_item, at) => at % columns === lane));
  return (
    <div className={classes("fx-drift", tilted && "fx-drift-tilted", className)} role="group" aria-label={label}>
      <div className="fx-drift-plane">
        {lanes.map((lane, at) => (
          <div
            key={at}
            className="fx-drift-lane"
            style={{ "--fx-duration": `${duration * (1 + (at % 3) * 0.18)}s` } as CSSProperties}
          >
            {/* Twice, so the loop has no seam; the copy is for the eyes only */}
            {[false, true].map((copy) => (
              <ul key={String(copy)} aria-hidden={copy || undefined} inert={copy}>
                {lane.map((item) => (
                  <li key={item.id} aria-label={item.label}>
                    {item.content}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
