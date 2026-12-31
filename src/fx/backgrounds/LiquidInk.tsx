import { useRef } from "react";

import { useCanvas } from "../canvas.js";
import { classes } from "../motion.js";
import { createFluid, paintFluid, stepFluid, stir, type Fluid } from "./fluid.js";

export type LiquidInkProps = {
  /** `#rrggbb` inks, taken in turn. */
  colors?: readonly string[];
  /** Cells along the longer side; more is finer and dearer. */
  detail?: number;
  className?: string;
};

const COLORS = ["#ff4f7b", "#7b61ff", "#1fb6c9"] as const;

const rgb = (hex: string): [number, number, number] =>
  [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) || 0) as [number, number, number];

/** Two slow hands that keep the water moving while nobody touches it. */
function drift(fluid: Fluid, time: number, inks: readonly [number, number, number][]): void {
  const { columns, rows } = fluid;
  for (const side of [0, 1]) {
    const phase = time * 0.55 + side * Math.PI;
    const x = columns * (0.5 + 0.32 * Math.cos(phase * (side ? 0.8 : 1)));
    const y = rows * (0.5 + 0.3 * Math.sin(phase * 1.3));
    const ink = inks[(Math.floor(time / 4) + side) % inks.length]!;
    stir(fluid, x, y, -Math.sin(phase) * 3.2, Math.cos(phase * 1.3) * 3.2, ink, Math.max(2, rows * 0.05));
  }
}

/**
 * Ink in simulated water. The pointer drags it along; left alone it keeps swirling. The canvas
 * is see-through, so it sits on a light or a dark ground.
 */
export function LiquidInk({ colors = COLORS, detail = 112, className }: LiquidInkProps) {
  const world = useRef<{
    size: string;
    fluid: Fluid;
    sheet: CanvasRenderingContext2D;
    image: ImageData;
    last?: { x: number; y: number } | undefined;
  } | null>(null);
  const ref = useCanvas(
    ({ ctx, width, height, time, delta, pointer, still }) => {
      if (!width || !height) return;
      const scale = detail / Math.max(width, height);
      const columns = Math.max(8, Math.round(width * scale));
      const rows = Math.max(8, Math.round(height * scale));
      const size = `${columns}x${rows}`;
      const inks = colors.map(rgb);
      let state = world.current;
      if (state?.size !== size) {
        const sheet = document.createElement("canvas");
        sheet.width = columns;
        sheet.height = rows;
        const context = sheet.getContext("2d") as CanvasRenderingContext2D;
        state = world.current = { size, fluid: createFluid(columns, rows), sheet: context, image: context.createImageData(columns, rows) };
        // without motion the one picture shows water that was already stirred
        if (still) {
          for (let i = 0; i < 90; i++) {
            drift(state.fluid, i / 15, inks);
            stepFluid(state.fluid, 1 / 15);
          }
        }
      }
      if (!still) {
        drift(state.fluid, time, inks);
        if (pointer.inside) {
          const x = (pointer.x / width) * columns;
          const y = (pointer.y / height) * rows;
          const from = state.last ?? { x, y };
          const ink = inks[Math.floor(time) % inks.length]!;
          if (x !== from.x || y !== from.y || pointer.down) {
            stir(state.fluid, x, y, (x - from.x) * 9, (y - from.y) * 9, ink, Math.max(2, rows * (pointer.down ? 0.085 : 0.06)));
          }
          state.last = { x, y };
        } else {
          state.last = undefined;
        }
        stepFluid(state.fluid, delta);
      }
      paintFluid(state.fluid, state.image.data);
      state.sheet.putImageData(state.image, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(state.sheet.canvas, 0, 0, width, height);
    },
    [colors, detail],
  );

  return <canvas ref={ref} className={classes("fx-ink", className)} aria-hidden="true" />;
}
