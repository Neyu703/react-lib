import { useEffect, useRef, type CSSProperties } from "react";

import { classes, reducedMotion } from "../motion.js";

export type CubeFieldProps = {
  columns?: number;
  rows?: number;
  /** How far the pointer reaches, in cubes. */
  reach?: number;
  className?: string;
};

/** A field of cubes that turn towards the pointer and send a wave on a press. Decoration only. */
export function CubeField({ columns = 8, rows = 5, reach = 3, className }: CubeFieldProps) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const field = root.current!;
    if (reducedMotion()) return undefined;
    const cubes = Array.from(field.querySelectorAll<HTMLElement>(".fx-cube"));
    const timers: ReturnType<typeof setTimeout>[] = [];
    const cellAt = (event: PointerEvent): { x: number; y: number } => {
      const box = field.getBoundingClientRect();
      return {
        x: ((event.clientX - box.left) / (box.width || 1)) * columns - 0.5,
        y: ((event.clientY - box.top) / (box.height || 1)) * rows - 0.5,
      };
    };
    const tilt = (at: { x: number; y: number } | null): void => {
      cubes.forEach((cube, index) => {
        const dx = at ? (index % columns) - at.x : 0;
        const dy = at ? Math.floor(index / columns) - at.y : 0;
        const near = at ? Math.max(0, 1 - Math.hypot(dx, dy) / reach) : 0;
        cube.style.setProperty("--fx-turn-x", `${-dy * near * 55}deg`);
        cube.style.setProperty("--fx-turn-y", `${dx * near * 55}deg`);
        cube.style.setProperty("--fx-glow", near.toFixed(2));
      });
    };
    const move = (event: PointerEvent): void => tilt(cellAt(event));
    const leave = (): void => tilt(null);
    const wave = (event: PointerEvent): void => {
      const at = cellAt(event);
      cubes.forEach((cube, index) => {
        const distance = Math.hypot((index % columns) - at.x, Math.floor(index / columns) - at.y);
        cube.classList.remove("fx-wave");
        timers.push(setTimeout(() => cube.classList.add("fx-wave"), distance * 55));
      });
    };
    field.addEventListener("pointermove", move);
    field.addEventListener("pointerleave", leave);
    field.addEventListener("pointerdown", wave);
    return () => {
      timers.forEach(clearTimeout);
      field.removeEventListener("pointermove", move);
      field.removeEventListener("pointerleave", leave);
      field.removeEventListener("pointerdown", wave);
    };
  }, [columns, rows, reach]);
  return (
    <div
      ref={root}
      className={classes("fx-cubes", className)}
      aria-hidden="true"
      style={{ "--fx-columns": columns, "--fx-rows": rows } as CSSProperties}
    >
      {Array.from({ length: columns * rows }, (_, at) => (
        <span key={at} className="fx-cube">
          <i />
          <i />
          <i />
        </span>
      ))}
    </div>
  );
}
