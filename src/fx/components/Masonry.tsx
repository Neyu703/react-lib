import { type CSSProperties, type HTMLAttributes, useRef } from "react";

import { useFlip } from "../../web/hooks/useFlip.js";
import { classes, useInView } from "../motion.js";
import type { Slide } from "./Carousel.js";

export type MasonryProps = HTMLAttributes<HTMLUListElement> & {
  items: readonly Slide[];
  /** Smallest width of a column in px. */
  columnWidth?: number;
};

/** Pictures of any height packed into columns. They rise in one after the other and glide when the list changes. */
export function Masonry({ items, columnWidth = 140, className, style, ...rest }: MasonryProps) {
  const ref = useRef<HTMLUListElement>(null);
  const seen = useInView(ref);
  useFlip(ref, items.map((item) => item.id).join());
  return (
    <ul {...rest} ref={ref} className={classes("fx-masonry", seen && "fx-in", className)} style={{ columnWidth, ...style }}>
      {items.map((item, at) => (
        <li key={item.id} data-tile={item.id} aria-label={item.label} style={{ "--fx-delay": `${Math.min(at, 12) * 50}ms` } as CSSProperties}>
          {item.content}
        </li>
      ))}
    </ul>
  );
}
