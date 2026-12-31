import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

import { classes, reducedMotion } from "../motion.js";

export type DiscardProps = {
  children: ReactNode;
  /** Turn true to destroy the content. */
  gone: boolean;
  /** Runs when nothing is left to see; remove the content then. */
  onGone: () => void;
  effect?: "shred" | "crumple";
  className?: string;
};

export const DISCARD_MS = { shred: 900, crumple: 700 };
const STRIPS = 8;

/** Makes a deletion visible: the content goes through the shredder or gets crumpled and tossed. */
export function Discard({ children, gone, onGone, effect = "shred", className }: DiscardProps) {
  const done = useRef(onGone);
  done.current = onGone;
  useEffect(() => {
    if (!gone) return undefined;
    const timer = setTimeout(() => done.current(), reducedMotion() ? 0 : DISCARD_MS[effect]);
    return () => clearTimeout(timer);
  }, [gone, effect]);
  const shredding = gone && effect === "shred" && !reducedMotion();

  return (
    <div
      className={classes("fx-discard", className)}
      data-effect={effect}
      data-gone={gone || undefined}
      inert={gone}
      style={{ "--fx-time": `${DISCARD_MS[effect]}ms`, "--fx-strips": STRIPS } as CSSProperties}
    >
      <div className="fx-discard-content" data-cut={shredding || undefined}>
        {children}
      </div>
      {shredding
        ? Array.from({ length: STRIPS }, (_, at) => (
            <div key={at} className="fx-discard-strip" aria-hidden="true" style={{ "--fx-at": at } as CSSProperties}>
              {children}
            </div>
          ))
        : null}
    </div>
  );
}
