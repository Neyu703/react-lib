import { useEffect, useRef, type ReactNode } from "react";

import { classes, reducedMotion } from "../motion.js";

export type CursorReticleProps = {
  children: ReactNode;
  /** `lock`: corners that snap around targets. `crosshair`: two lines through the pointer. */
  variant?: "lock" | "crosshair";
  /** What `lock` snaps to. Keyboard focus on a target locks it as well. */
  targets?: string;
  className?: string;
};

const FREE = 28;
const MARGIN = 6;

export function CursorReticle({
  children,
  variant = "lock",
  targets = "button, a, [data-fx-target]",
  className,
}: CursorReticleProps) {
  const root = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const area = root.current!;
    const shape = mark.current!;
    const place = (x: number, y: number, width: number, height: number): void => {
      shape.style.translate = `${x}px ${y}px`;
      shape.style.width = `${width}px`;
      shape.style.height = `${height}px`;
    };
    const lock = (target: Element): void => {
      const box = area.getBoundingClientRect();
      const rect = target.getBoundingClientRect();
      area.dataset.locked = "true";
      area.dataset.shown = "true";
      place(
        rect.left - box.left - MARGIN,
        rect.top - box.top - MARGIN,
        rect.width + MARGIN * 2,
        rect.height + MARGIN * 2,
      );
    };
    const targetOf = (event: Event): Element | null =>
      variant === "lock" ? (event.target as Element).closest(targets) : null;
    const release = (): void => {
      delete area.dataset.locked;
      delete area.dataset.shown;
    };
    const move = (event: PointerEvent): void => {
      if (event.pointerType === "touch") return;
      const target = targetOf(event);
      if (target) {
        lock(target);
        return;
      }
      const box = area.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      delete area.dataset.locked;
      area.dataset.shown = "true";
      if (variant === "lock") place(x - FREE / 2, y - FREE / 2, FREE, FREE);
      else {
        area.style.setProperty("--fx-x", `${x}px`);
        area.style.setProperty("--fx-y", `${y}px`);
      }
    };
    const focus = (event: FocusEvent): void => {
      const target = targetOf(event);
      if (target) lock(target);
    };
    area.toggleAttribute("data-still", reducedMotion());
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerleave", release);
    area.addEventListener("focusin", focus);
    area.addEventListener("focusout", release);
    return () => {
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", release);
      area.removeEventListener("focusin", focus);
      area.removeEventListener("focusout", release);
    };
  }, [variant, targets]);
  return (
    <div ref={root} className={classes("fx-reticle", `fx-reticle-${variant}`, className)}>
      {children}
      <span ref={mark} className="fx-reticle-mark" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
    </div>
  );
}
