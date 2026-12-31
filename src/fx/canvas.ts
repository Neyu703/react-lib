import { useEffect, useRef, type RefObject } from "react";

import { reducedMotion } from "./motion.js";

export type Point = { x: number; y: number };

export type Pointer = Point & {
  /** The pointer is over the area (or a finger is down on it). */
  inside: boolean;
  /** Counts presses, so a scene can react to each one once. */
  presses: number;
};

export type Frame = {
  context: CanvasRenderingContext2D;
  width: number;
  height: number;
  /** Seconds since the last frame, at most 0.05. */
  delta: number;
  /** Seconds since the scene started. */
  time: number;
  pointer: Pointer;
  /** The canvas's CSS `color`. */
  color: string;
};

export type Scene = (frame: Frame) => void;

/**
 * Draws a scene over its parent, driven by the pointer on that parent. Runs only while the area is
 * on screen and the tab is visible. With reduced motion nothing is drawn.
 */
export function useCanvasScene(ref: RefObject<HTMLCanvasElement | null>, create: () => Scene, key: string): void {
  const factory = useRef(create);
  factory.current = create;
  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const context = canvas?.getContext("2d");
    if (!canvas || !host || !context || reducedMotion()) return undefined;
    const scene = factory.current();
    const pointer: Pointer = { x: 0, y: 0, inside: false, presses: 0 };
    let width = 0;
    let height = 0;
    let onScreen = true;
    let previous: number | undefined;
    let time = 0;
    let id = 0;
    const resize = (): void => {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const loop = (now: number): void => {
      id = requestAnimationFrame(loop);
      if (!onScreen || document.hidden) {
        previous = undefined;
        return;
      }
      const delta = Math.min(0.05, (now - (previous ?? now)) / 1000);
      previous = now;
      time += delta;
      scene({ context, width, height, delta, time, pointer, color: getComputedStyle(canvas).color });
    };
    const move = (event: PointerEvent): void => {
      const box = canvas.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
      pointer.inside = true;
    };
    const down = (event: PointerEvent): void => {
      move(event);
      pointer.presses += 1;
    };
    const leave = (): void => {
      pointer.inside = false;
    };
    const lift = (event: PointerEvent): void => {
      if (event.pointerType !== "mouse") leave();
    };
    const events = [
      ["pointermove", move],
      ["pointerdown", down],
      ["pointerleave", leave],
      ["pointercancel", leave],
      ["pointerup", lift],
    ] as const;
    for (const [type, listener] of events) host.addEventListener(type, listener as EventListener, { passive: true });
    const sizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(resize);
    sizes?.observe(canvas);
    const sight =
      typeof IntersectionObserver === "undefined"
        ? undefined
        : new IntersectionObserver((entries) => {
            onScreen = entries.some((entry) => entry.isIntersecting);
          });
    sight?.observe(canvas);
    resize();
    id = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(id);
      sizes?.disconnect();
      sight?.disconnect();
      for (const [type, listener] of events) host.removeEventListener(type, listener as EventListener);
    };
  }, [ref, key]);
}
