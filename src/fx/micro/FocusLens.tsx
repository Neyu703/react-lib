import type { ReactNode } from "react";

import { classes } from "../motion.js";

export type FocusLensProps = {
  items: { key: string; content: ReactNode }[];
  className?: string;
};

/** A list where whatever you point at or tab to stays sharp while the rest steps back. */
export function FocusLens({ items, className }: FocusLensProps) {
  return (
    <ul className={classes("fx-focuslens", className)}>
      {items.map((item) => (
        <li key={item.key}>{item.content}</li>
      ))}
    </ul>
  );
}
