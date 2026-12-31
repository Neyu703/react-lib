import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

import { classes, reducedMotion } from "../motion.js";

export type DodgeProps = {
  children: ReactNode;
  /** While false it stands still. */
  active?: boolean;
  /** After this many escapes it gives up. */
  tries?: number;
  /** How far one escape goes, in pixels. */
  reach?: number;
  className?: string;
};

/** Content that slips away from a mouse pointer, for jokes and "are you really sure". Keyboard and touch reach it. */
export function Dodge({ children, active = true, tries = 5, reach = 80, className }: DodgeProps) {
  const [escape, setEscape] = useState({ x: 0, y: 0, count: 0 });
  const box = useRef<HTMLSpanElement>(null);
  const tired = escape.count >= tries;
  const flee = (event: PointerEvent): void => {
    if (!active || tired || event.pointerType !== "mouse" || reducedMotion()) return;
    const at = box.current!.getBoundingClientRect();
    const dx = at.left + at.width / 2 - event.clientX;
    const dy = at.top + at.height / 2 - event.clientY;
    // away from the pointer, turned a bit each time so it cannot be cornered; never further than two jumps from home
    const angle = Math.atan2(dy, dx) + (escape.count % 2 ? 0.9 : -0.9);
    const limit = (value: number): number => Math.min(reach * 2, Math.max(-reach * 2, value));
    let x = escape.x + Math.cos(angle) * reach;
    let y = escape.y + Math.sin(angle) * reach * 0.5;
    if (limit(x) !== x) x = -escape.x;
    setEscape({ x: limit(x), y: limit(y), count: escape.count + 1 });
  };
  const offset = active && !tired ? escape : { x: 0, y: 0 };
  return (
    <span
      className={classes("fx-dodge", className)}
      data-tired={tired || undefined}
      style={{ "--fx-x": `${offset.x}px`, "--fx-y": `${offset.y}px` } as CSSProperties}
    >
      <span ref={box} onPointerEnter={flee}>
        {children}
      </span>
    </span>
  );
}
