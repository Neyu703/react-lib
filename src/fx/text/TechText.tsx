import { useRef } from "react";

import { classes, useInView } from "../motion.js";
import { ScrambleText } from "./ScrambleText.js";

export type TechTextProps = {
  text: string;
  /** Small caption under the measuring line. */
  note?: string;
  className?: string;
};

/** A heading set up like a drawing: corner brackets close in, a measuring line runs under it. */
export function TechText({ text, note, className }: TechTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref);
  return (
    <span ref={ref} className={classes("fx-tech", seen && "fx-in", className)}>
      <ScrambleText text={text} replayOnHover />
      <i aria-hidden="true" />
      <i aria-hidden="true" />
      {note !== undefined && <small>{note}</small>}
    </span>
  );
}
