import { type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode, useEffect, useRef, useState } from "react";

import { classes, reducedMotion } from "../motion.js";

export type StackCard = {
  id: string;
  /** Name for screen readers. */
  label: string;
  content: ReactNode;
};

export type CardStackProps = {
  /** Accessible name of the stack. */
  label: string;
  cards: readonly StackCard[];
  /** "pile": a messy heap, throw the top card away. "swap": a staggered deck whose front card drops to the back. */
  variant?: "pile" | "swap";
  /** Moves on by itself after this many milliseconds; rests under the pointer and with focus. */
  autoPlay?: number;
  onChange?: (id: string) => void;
  nextLabel?: string;
  className?: string;
};

/** How far a card has to be dragged to count as thrown, in px. */
const THROW_PX = 80;

/** Cards on top of each other; the front one goes to the back by dragging, tapping "next" or the arrow keys. */
export function CardStack({
  label,
  cards,
  variant = "pile",
  autoPlay,
  onChange,
  nextLabel = "Nächste Karte",
  className,
}: CardStackProps) {
  const [top, setTop] = useState(0);
  const [gone, setGone] = useState<{ id: string; side: number }>();
  const [resting, setResting] = useState(false);
  const start = useRef<{ x: number; y: number }>(null);
  const count = cards.length;
  const front = count ? top % count : 0;

  const next = (side = 1): void => {
    if (count < 2) return;
    const leaving = cards[front]!;
    setGone({ id: leaving.id, side });
    setTop(front + 1);
    onChange?.(cards[(front + 1) % count]!.id);
  };

  useEffect(() => {
    if (!autoPlay || resting || reducedMotion()) return undefined;
    const timer = setTimeout(next, autoPlay);
    return () => clearTimeout(timer);
  });

  const drag = (event: PointerEvent<HTMLElement>): void => {
    if (!start.current) return;
    const card = event.currentTarget;
    card.style.setProperty("--fx-dx", `${event.clientX - start.current.x}px`);
    card.style.setProperty("--fx-dy", `${event.clientY - start.current.y}px`);
    card.dataset.dragging = "";
  };
  const release = (event: PointerEvent<HTMLElement>, throwable: boolean): void => {
    if (!start.current) return;
    const dx = event.clientX - start.current.x;
    start.current = null;
    const card = event.currentTarget;
    card.style.removeProperty("--fx-dx");
    card.style.removeProperty("--fx-dy");
    delete card.dataset.dragging;
    if (throwable && Math.abs(dx) > THROW_PX) next(Math.sign(dx));
  };
  const keys = (event: KeyboardEvent): void => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    next(event.key === "ArrowRight" ? 1 : -1);
  };

  return (
    <div
      className={classes("fx-stack", `fx-stack-${variant}`, className)}
      role="group"
      aria-label={label}
      onKeyDown={keys}
      onPointerEnter={() => setResting(true)}
      onPointerLeave={() => setResting(false)}
      onFocus={() => setResting(true)}
      onBlur={() => setResting(false)}
    >
      <div className="fx-stack-cards">
        {cards.map((card, at) => {
          const depth = (at - front + count) % count;
          const thrown = gone?.id === card.id && depth === count - 1;
          return (
            <article
              key={card.id}
              className={classes("fx-stack-card", thrown && "fx-thrown")}
              aria-label={card.label}
              aria-hidden={depth > 0}
              inert={depth > 0}
              style={{ "--fx-depth": depth, "--fx-tilt": `${((at * 7) % 11) - 5}deg`, "--fx-side": gone?.side ?? 1, zIndex: count - depth } as CSSProperties}
              onAnimationEnd={() => setGone(undefined)}
              onPointerDown={(event) => {
                if (depth > 0 || event.button > 0) return;
                start.current = { x: event.clientX, y: event.clientY };
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onPointerMove={drag}
              onPointerUp={(event) => release(event, true)}
              onPointerCancel={(event) => release(event, false)}
            >
              {card.content}
            </article>
          );
        })}
      </div>
      <button type="button" className="fx-stack-next fx-plain" onClick={() => next()} disabled={count < 2}>
        {nextLabel}
      </button>
    </div>
  );
}
