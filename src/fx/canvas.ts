import { useEffect, useRef, type RefObject } from "react";

import { reducedMotion } from "./motion.js";

export type CanvasFrame = {
  ctx: CanvasRenderingContext2D;
  /** Size in CSS pixels. */
  width: number;
  height: number;
  /** Seconds since the start and since the previous frame. */
  time: number;
  delta: number;
  /** Position inside the canvas; `inside` is false while the pointer is away. */
  pointer: { x: number; y: number; inside: boolean; down: boolean };
  /** True with reduced motion: draw the finished picture, it is the only frame. */
  still: boolean;
};

/**
 * Runs `draw` every frame while the canvas is on screen. The element listening for the pointer is the
 * canvas' parent, so content layered above the canvas does not swallow it.
 */
export function useCanvas(
  draw: (frame: CanvasFrame) => void,
  deps: readonly unknown[] = [],
  /** Runs the loop despite reduced motion, because the user asked for the movement. */
  moving = false,
): RefObject<HTMLCanvasElement | null> {
  const ref = useRef<HTMLCanvasElement>(null);
  const latest = useRef(draw);
  latest.current = draw;

  useEffect(() => {
    const canvas = ref.current as HTMLCanvasElement;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;
    const host = canvas.parentElement as HTMLElement;
    const still = reducedMotion() && !moving;
    const pointer = { x: 0, y: 0, inside: false, down: false };
    let width = 0;
    let height = 0;
    let time = 0;
    let previous: number | undefined;
    let id = 0;
    let visible = true;

    const paint = (delta: number): void => {
      latest.current({ ctx, width, height, time, delta, pointer, still });
    };
    const resize = (): void => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (still) paint(0);
    };
    const step = (now: number): void => {
      const delta = previous === undefined ? 0 : Math.min(0.05, (now - previous) / 1000);
      previous = now;
      time += delta;
      paint(delta);
      id = requestAnimationFrame(step);
    };
    const run = (): void => {
      cancelAnimationFrame(id);
      previous = undefined;
      if (visible && !still) id = requestAnimationFrame(step);
    };
    const move = (event: PointerEvent): void => {
      const box = canvas.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
      pointer.inside = true;
    };
    const down = (event: PointerEvent): void => {
      move(event);
      pointer.down = true;
    };
    const up = (): void => {
      pointer.down = false;
    };
    const leave = (): void => {
      pointer.inside = false;
      pointer.down = false;
    };

    host.addEventListener("pointermove", move);
    host.addEventListener("pointerdown", down);
    host.addEventListener("pointerup", up);
    host.addEventListener("pointerleave", leave);
    const sizes = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
    sizes?.observe(canvas);
    const sight =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver((entries) => {
            visible = entries.some((entry) => entry.isIntersecting);
            run();
          });
    sight?.observe(canvas);
    resize();
    run();
    return () => {
      cancelAnimationFrame(id);
      sizes?.disconnect();
      sight?.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("pointerup", up);
      host.removeEventListener("pointerleave", leave);
    };
  }, [...deps, moving]);

  return ref;
}
