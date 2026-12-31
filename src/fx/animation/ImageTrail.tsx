import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

import { classes, reducedMotion } from "../motion.js";

export type ImageTrailProps = {
  /** Image addresses, shown one after the other. Decoration only. */
  images: readonly string[];
  children?: ReactNode;
  /** Pixels the pointer travels before the next image drops. */
  spacing?: number;
  className?: string;
};

type Drop = { id: number; x: number; y: number; dx: number; dy: number; tilt: number };

const MOST = 12;

/** Pictures drop along the way of the pointer, drift on in its direction and fade. */
export function ImageTrail({ images, children, spacing = 80, className }: ImageTrailProps) {
  const [drops, setDrops] = useState<Drop[]>([]);
  const last = useRef<{ x: number; y: number }>(undefined);
  const count = useRef(0);
  const move = (event: PointerEvent<HTMLDivElement>): void => {
    if (!images.length || reducedMotion()) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    const from = (last.current ??= { x, y });
    const dx = x - from.x;
    const dy = y - from.y;
    if (Math.hypot(dx, dy) < spacing) return;
    last.current = { x, y };
    const id = count.current++;
    setDrops((all) => [...all.slice(1 - MOST), { id, x, y, dx: dx / 2, dy: dy / 2, tilt: ((id * 37) % 21) - 10 }]);
  };
  return (
    <div
      className={classes("fx-image-trail", className)}
      onPointerMove={move}
      onPointerLeave={() => (last.current = undefined)}
    >
      {children}
      {drops.map((drop) => (
        <img
          key={drop.id}
          src={images[drop.id % images.length]}
          alt=""
          aria-hidden="true"
          style={
            {
              left: drop.x,
              top: drop.y,
              "--fx-dx": `${drop.dx}px`,
              "--fx-dy": `${drop.dy}px`,
              "--fx-tilt": `${drop.tilt}deg`,
            } as CSSProperties
          }
          onAnimationEnd={() => setDrops((all) => all.filter((other) => other.id !== drop.id))}
        />
      ))}
    </div>
  );
}
