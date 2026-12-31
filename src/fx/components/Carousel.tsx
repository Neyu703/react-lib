import { type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";

import { classes, reducedMotion } from "../motion.js";
import { useWarp } from "./useWarp.js";

export type Slide = {
  id: string;
  /** Name for screen readers and the dots. */
  label: string;
  content: ReactNode;
};

/**
 * slide: one row that glides. depth: the neighbours stand behind, turned. ring: a 3D carousel.
 * arc: a row bent along a circle. morph: one place, the pixels melt into the next picture.
 * accordion: all side by side, the chosen one wide.
 */
export type CarouselVariant = "slide" | "depth" | "ring" | "arc" | "morph" | "accordion";

export type CarouselProps = {
  /** Accessible name. */
  label: string;
  slides: readonly Slide[];
  variant?: CarouselVariant;
  /** Moves on after this many milliseconds; rests under the pointer and with focus. */
  autoPlay?: number;
  onChange?: (id: string) => void;
  previousLabel?: string;
  nextLabel?: string;
  className?: string;
};

/** Pointer travel that counts as one slide, in px. */
const SWIPE_PX = 120;

/** Shortest way from the current position to a slide, going round. */
const around = (value: number, count: number): number => {
  const rest = ((value % count) + count) % count;
  return rest > count / 2 ? rest - count : rest;
};

/** An endless carousel: drag, swipe, arrow keys, buttons and dots. The variant only changes how it looks. */
export function Carousel({
  label,
  slides,
  variant = "slide",
  autoPlay,
  onChange,
  previousLabel = "Zurück",
  nextLabel = "Weiter",
  className,
}: CarouselProps) {
  // Counts on past the ends, so the ring keeps turning the same way
  const [position, setPosition] = useState(0);
  const [drag, setDrag] = useState(0);
  const [resting, setResting] = useState(false);
  const start = useRef<number>(null);
  const moved = useRef(false);
  const before = useRef(new Map<string, number>());
  const count = slides.length;
  const active = count ? ((position % count) + count) % count : 0;
  const warp = `fx-warp-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const view = useRef<HTMLDivElement>(null);
  const map = useRef<SVGFEDisplacementMapElement>(null);
  useWarp(variant === "morph", warp, position, drag, view, map);

  const go = (next: number): void => {
    if (count < 2 || next === position) return;
    setPosition(next);
    onChange?.(slides[((next % count) + count) % count]!.id);
  };

  useEffect(() => {
    if (!autoPlay || resting || reducedMotion()) return undefined;
    const timer = setTimeout(() => go(position + 1), autoPlay);
    return () => clearTimeout(timer);
  });

  const down = (event: PointerEvent): void => {
    if (event.button > 0) return;
    start.current = event.clientX;
    moved.current = false;
  };
  const move = (event: PointerEvent): void => {
    if (start.current === null) return;
    const travel = event.clientX - start.current;
    if (!moved.current && Math.abs(travel) < 8) return;
    if (!moved.current) event.currentTarget.setPointerCapture(event.pointerId);
    moved.current = true;
    setDrag(travel / SWIPE_PX);
  };
  const end = (keep: boolean): void => {
    if (start.current === null) return;
    start.current = null;
    setDrag(0);
    // A short flick already turns one slide, a long drag several
    if (keep && moved.current) go(position - Math.sign(drag) * Math.ceil(Math.abs(drag) - 0.25));
  };
  const keys = (event: KeyboardEvent): void => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    go(position + (event.key === "ArrowRight" ? 1 : -1));
  };

  return (
    <div
      className={classes("fx-carousel", `fx-carousel-${variant}`, drag !== 0 && "fx-dragging", className)}
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={keys}
      onPointerEnter={() => setResting(true)}
      onPointerLeave={() => setResting(false)}
      onFocus={() => setResting(true)}
      onBlur={() => setResting(false)}
    >
      {variant === "morph" ? (
        <svg className="fx-carousel-filter" width="0" height="0" aria-hidden="true">
          <filter id={warp} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.008 0.02" numOctaves="2" seed="4" result="noise" />
            <feDisplacementMap ref={map} in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      ) : null}
      <div
        ref={view}
        className="fx-carousel-view"
        tabIndex={0}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={() => end(true)}
        onPointerCancel={() => end(false)}
      >
        <ul
          className="fx-carousel-track"
          style={{ "--fx-turn": position - drag, "--fx-count": count } as CSSProperties}
        >
          {slides.map((slide, at) => {
            const offset = around(at - active, count) + drag;
            // A slide that changes sides must not fly across the others
            const jumps = Math.abs(offset - (before.current.get(slide.id) ?? offset)) > 1.5;
            before.current.set(slide.id, offset);
            const current = at === active;
            return (
              <li
                key={slide.id}
                className={classes("fx-slide", jumps && "fx-jump")}
                aria-roledescription="slide"
                aria-label={slide.label}
                aria-current={current || undefined}
                style={
                  {
                    "--fx-o": offset,
                    "--fx-abs": Math.abs(offset),
                    "--fx-at": at,
                  } as CSSProperties
                }
                onClick={() => {
                  if (!current && !moved.current) go(position + around(at - active, count));
                }}
              >
                <div className="fx-slide-content" inert={!current}>
                  {slide.content}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="fx-carousel-controls">
        <button type="button" className="fx-plain" aria-label={previousLabel} disabled={count < 2} onClick={() => go(position - 1)}>
          ‹
        </button>
        <span className="fx-carousel-dots">
          {slides.map((slide, at) => (
            <button
              key={slide.id}
              type="button"
              className="fx-plain fx-dot"
              aria-label={slide.label}
              aria-current={at === active || undefined}
              onClick={() => go(position + around(at - active, count))}
            />
          ))}
        </span>
        <button type="button" className="fx-plain" aria-label={nextLabel} disabled={count < 2} onClick={() => go(position + 1)}>
          ›
        </button>
      </div>
      <span className="fx-sr" role="status">
        {autoPlay && !resting ? "" : slides[active]?.label}
      </span>
    </div>
  );
}
