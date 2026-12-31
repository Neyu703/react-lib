import { useRef } from "react";

import { useCanvas } from "../canvas.js";
import { classes } from "../motion.js";

export type ParticleTextProps = {
  text: string;
  /** Distance between two particles in pixels; smaller means more of them. */
  gap?: number;
  className?: string;
};

type Dot = { x: number; y: number; homeX: number; homeY: number; vx: number; vy: number };

const PUSH = 70;

/** The text made of dots that fly into place and give way to the pointer. */
export function ParticleText({ text, gap = 4, className }: ParticleTextProps) {
  const dots = useRef<{ key: string; list: Dot[] }>({ key: "", list: [] });
  const ref = useCanvas(
    ({ ctx, width, height, delta, pointer, still }) => {
      const key = `${text}|${width}|${height}|${gap}`;
      if (dots.current.key !== key && width && height) {
        dots.current = { key, list: sample(ctx, text, width, height, gap) };
      }
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = getComputedStyle(ctx.canvas).color;
      const ease = Math.min(1, delta * 60);
      for (const dot of dots.current.list) {
        if (still) {
          dot.x = dot.homeX;
          dot.y = dot.homeY;
        } else {
          const dx = dot.x - pointer.x;
          const dy = dot.y - pointer.y;
          const distance = Math.hypot(dx, dy) || 1;
          if (pointer.inside && distance < PUSH) {
            const force = ((PUSH - distance) / PUSH) * 2.4 * ease;
            dot.vx += (dx / distance) * force;
            dot.vy += (dy / distance) * force;
          }
          dot.vx = (dot.vx + (dot.homeX - dot.x) * 0.02 * ease) * 0.86;
          dot.vy = (dot.vy + (dot.homeY - dot.y) * 0.02 * ease) * 0.86;
          dot.x += dot.vx * ease;
          dot.y += dot.vy * ease;
        }
        ctx.fillRect(dot.x, dot.y, gap * 0.6, gap * 0.6);
      }
    },
    [text, gap],
  );
  return (
    <span className={classes("fx-particle-text", className)}>
      <span className="fx-sr">{text}</span>
      <canvas ref={ref} aria-hidden="true" />
    </span>
  );
}

/** Draws the text once and keeps a dot for every covered cell. */
function sample(ctx: CanvasRenderingContext2D, text: string, width: number, height: number, gap: number): Dot[] {
  ctx.save();
  ctx.clearRect(0, 0, width, height);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  let size = height * 0.8;
  ctx.font = `800 ${size}px system-ui, sans-serif`;
  const measured = ctx.measureText(text).width;
  if (measured > width * 0.95) size *= (width * 0.95) / measured;
  ctx.font = `800 ${size}px system-ui, sans-serif`;
  ctx.fillText(text, width / 2, height / 2);
  const scale = ctx.getTransform().a;
  const image = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
  const found: Dot[] = [];
  for (let y = 0; y < height; y += gap) {
    for (let x = 0; x < width; x += gap) {
      const at = (Math.floor(y * scale) * image.width + Math.floor(x * scale)) * 4 + 3;
      if (image.data[at]! > 128) {
        found.push({ x: Math.random() * width, y: Math.random() * height, homeX: x, homeY: y, vx: 0, vy: 0 });
      }
    }
  }
  return found;
}
