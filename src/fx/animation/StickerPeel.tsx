import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

import { classes } from "../motion.js";

export type StickerPeelProps = {
  children: ReactNode;
  /** Accessible name, e.g. "Sticker, draggable". */
  label: string;
  className?: string;
};

const STEP = 16;

/** A sticker whose corner curls up, and that can be picked up and put somewhere else. */
export function StickerPeel({ children, label, className }: StickerPeelProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const place = useRef({ x: 0, y: 0 });
  const grip = useRef<{ x: number; y: number }>(undefined);
  const [held, setHeld] = useState(false);

  const moveTo = (x: number, y: number): void => {
    place.current = { x, y };
    ref.current!.style.translate = `${x}px ${y}px`;
  };
  const down = (event: PointerEvent<HTMLButtonElement>): void => {
    event.currentTarget.setPointerCapture?.(event.pointerId);
    grip.current = { x: event.clientX - place.current.x, y: event.clientY - place.current.y };
    setHeld(true);
  };
  const move = (event: PointerEvent): void => {
    if (grip.current) moveTo(event.clientX - grip.current.x, event.clientY - grip.current.y);
  };
  const drop = (): void => {
    grip.current = undefined;
    setHeld(false);
  };
  const key = (event: KeyboardEvent): void => {
    const by = {
      ArrowLeft: [-STEP, 0],
      ArrowRight: [STEP, 0],
      ArrowUp: [0, -STEP],
      ArrowDown: [0, STEP],
    }[event.key];
    if (!by && event.key !== "Home") return;
    event.preventDefault();
    if (by) moveTo(place.current.x + by[0]!, place.current.y + by[1]!);
    else moveTo(0, 0);
  };

  return (
    <button
      ref={ref}
      type="button"
      className={classes("fx-sticker", held && "fx-held", className)}
      aria-label={label}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={drop}
      onPointerCancel={drop}
      onKeyDown={key}
    >
      <span className="fx-sticker-face">{children}</span>
      <span className="fx-sticker-flap" aria-hidden="true" />
    </button>
  );
}
