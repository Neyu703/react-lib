import type { HTMLAttributes, PointerEvent } from "react";

import { classes } from "../motion.js";
import { trackPointer } from "./SpotlightCard.js";

export type CardGridProps = HTMLAttributes<HTMLDivElement> & {
  /** Everything is grey except around the pointer. */
  monochrome?: boolean;
  /** Smallest width of a column in px. */
  columnWidth?: number;
};

/**
 * A bento grid whose SpotlightCards share one light: it reaches across the gaps onto the neighbours.
 * A child with class `fx-wide` or `fx-tall` spans two tracks.
 */
export function CardGrid({ monochrome, columnWidth = 180, className, style, children, onPointerMove, ...rest }: CardGridProps) {
  const move = (event: PointerEvent<HTMLDivElement>): void => {
    onPointerMove?.(event);
    const grid = event.currentTarget;
    trackPointer(grid, event.clientX, event.clientY);
    for (const card of grid.querySelectorAll<HTMLElement>(".fx-spotlight")) trackPointer(card, event.clientX, event.clientY);
  };
  return (
    <div
      {...rest}
      className={classes("fx-card-grid", monochrome && "fx-monochrome", className)}
      style={{ gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${columnWidth}px), 1fr))`, ...style }}
      onPointerMove={move}
    >
      {children}
    </div>
  );
}
