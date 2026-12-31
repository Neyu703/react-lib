import { type CSSProperties, type KeyboardEvent, type PointerEvent, useEffect, useRef } from "react";

import { classes, reducedMotion } from "../motion.js";
import type { Slide } from "./Carousel.js";

export type SphereGalleryProps = {
  label: string;
  items: readonly Slide[];
  /** dome: rows around a sphere. spiral: one endless looking coil, seen from the front. */
  layout?: "dome" | "spiral";
  /** Turns by itself, in degrees per second. 0 rests. */
  speed?: number;
  onSelect?: (id: string) => void;
  className?: string;
};

/** Where item `at` sits: angle around the axis, tilt up or down, height. */
const place = (layout: "dome" | "spiral", at: number, count: number): { turn: number; tilt: number; lift: number } => {
  if (layout === "spiral") return { turn: at * 40, tilt: 0, lift: (at - (count - 1) / 2) * 14 };
  const rows = count > 12 ? 3 : count > 5 ? 2 : 1;
  const columns = Math.ceil(count / rows);
  const row = at % rows;
  return { turn: (Math.floor(at / rows) * 360) / columns + (row % 2) * (180 / columns), tilt: (row - (rows - 1) / 2) * -32, lift: 0 };
};

/** Items on a sphere or a coil that you spin by dragging, with momentum. Arrow keys step, focus turns to the item. */
export function SphereGallery({ label, items, layout = "dome", speed = 8, onSelect, className }: SphereGalleryProps) {
  const ring = useRef<HTMLUListElement>(null);
  const angle = useRef(0);
  const velocity = useRef(0);
  const drag = useRef<{ x: number; moved: boolean }>(null);
  const held = useRef(false);

  const turnTo = (value: number): void => {
    angle.current = value;
    ring.current!.style.setProperty("--fx-turn", `${value.toFixed(2)}deg`);
  };

  useEffect(() => {
    if (reducedMotion()) return undefined;
    let last: number | undefined;
    let id = requestAnimationFrame(function step(time) {
      const seconds = Math.min(0.05, (time - (last ?? time)) / 1000);
      last = time;
      if (!drag.current && !held.current) {
        turnTo(angle.current + (speed + velocity.current) * seconds);
        velocity.current *= 0.95;
      }
      id = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(id);
  }, [speed]);

  const move = (event: PointerEvent): void => {
    const state = drag.current;
    if (!state) return;
    const travel = event.clientX - state.x;
    if (!state.moved && Math.abs(travel) < 6) return;
    if (!state.moved) event.currentTarget.setPointerCapture(event.pointerId);
    state.moved = true;
    state.x = event.clientX;
    velocity.current = travel * 20;
    turnTo(angle.current + travel * 0.35);
  };
  const release = (): void => {
    // The flag survives until the click that follows the release
    const moved = drag.current?.moved;
    drag.current = null;
    if (moved) ring.current!.dataset.dragged = "";
  };
  const keys = (event: KeyboardEvent): void => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    velocity.current = 0;
    turnTo(angle.current + (event.key === "ArrowRight" ? -1 : 1) * (360 / Math.max(1, items.length)));
  };

  return (
    <div
      className={classes("fx-sphere", `fx-sphere-${layout}`, className)}
      role="group"
      aria-label={label}
      onKeyDown={keys}
      onPointerDown={(event) => {
        if (event.button > 0) return;
        delete ring.current!.dataset.dragged;
        drag.current = { x: event.clientX, moved: false };
      }}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerEnter={(event) => {
        held.current = event.pointerType === "mouse";
      }}
      onPointerLeave={() => {
        held.current = false;
      }}
    >
      <ul ref={ring}>
        {items.map((item, at) => {
          const { turn, tilt, lift } = place(layout, at, items.length);
          return (
            <li key={item.id} style={{ "--fx-at-turn": `${turn}deg`, "--fx-at-tilt": `${tilt}deg`, "--fx-lift": `${lift}px` } as CSSProperties}>
              <button
                type="button"
                className="fx-plain"
                aria-label={item.label}
                onFocus={(event) => {
                  if (!event.currentTarget.matches(":focus-visible")) return;
                  held.current = true;
                  turnTo(-turn);
                }}
                onBlur={() => {
                  held.current = false;
                }}
                onClick={() => {
                  if (ring.current!.dataset.dragged === undefined) onSelect?.(item.id);
                }}
              >
                {item.content}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
