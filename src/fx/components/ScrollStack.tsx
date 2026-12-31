import { type CSSProperties, type HTMLAttributes, Children } from "react";

import { classes } from "../motion.js";

export type ScrollStackProps = HTMLAttributes<HTMLOListElement> & {
  /** Distance from the top of the scroller where the first card sticks, in px. */
  top?: number;
  /** How much of each covered card stays visible, in px. */
  peek?: number;
};

/** Cards that stick one over the other while the page scrolls. Where supported, covered ones step back. */
export function ScrollStack({ top = 16, peek = 14, className, children, ...rest }: ScrollStackProps) {
  return (
    <ol {...rest} className={classes("fx-scroll-stack", className)}>
      {Children.map(children, (child, at) => (
        <li style={{ top: top + at * peek, "--fx-at": at } as CSSProperties}>
          <div>{child}</div>
        </li>
      ))}
    </ol>
  );
}
