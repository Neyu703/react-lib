import { useRef } from "react";

import { useCanvas } from "../canvas.js";
import { classes } from "../motion.js";
import { stepBalls, type Ball, type Pit } from "./balls.js";

export type BallPitProps = {
  count?: number;
  /** Hex or any CSS colour, dealt out over the balls. */
  colors?: readonly string[];
  /** Downwards pull in pixels per second squared; 0 lets them float. */
  gravity?: number;
  className?: string;
};

const COLORS = ["#ff7a59", "#7b61ff", "#36c9f9", "#ff5ca8"] as const;

/** Deterministic noise, so a pit looks the same on every visit. */
const chance = (seed: number): number => {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
};

function fill(count: number, width: number, height: number): Ball[] {
  // radius from the box, so the balls fill about a third of it at any size
  const mean = Math.sqrt((width * height * 0.32) / (Math.PI * Math.max(1, count)));
  return Array.from({ length: count }, (_, index) => {
    const r = mean * (0.65 + chance(index) * 0.7);
    return {
      r,
      x: r + chance(index + 0.2) * Math.max(0, width - 2 * r),
      y: r + chance(index + 0.4) * Math.max(0, height - 2 * r),
      vx: (chance(index + 0.6) - 0.5) * 240,
      vy: (chance(index + 0.8) - 0.5) * 240,
    };
  });
}

/** Glossy balls that really bump into each other; the pointer shoves them, a press blows them apart. */
export function BallPit({ count = 36, colors = COLORS, gravity = 500, className }: BallPitProps) {
  const world = useRef({ balls: [] as Ball[], size: "", pressed: false });
  const ref = useCanvas(
    ({ ctx, width, height, delta, pointer, still }) => {
      if (!width || !height) return;
      const state = world.current;
      const size = `${width}x${height}x${count}`;
      if (state.size !== size) {
        state.size = size;
        state.balls = fill(count, width, height);
        // without motion the one picture shows them already at rest
        if (still) for (let i = 0; i < 400; i++) stepBalls(state.balls, { width, height, gravity }, 1 / 60);
      }
      const pit: Pit = {
        width,
        height,
        gravity,
        pusher: pointer.inside ? { x: pointer.x, y: pointer.y, r: Math.min(width, height) * 0.08 } : undefined,
      };
      if (pointer.down && !state.pressed) {
        for (const ball of state.balls) {
          const dx = ball.x - pointer.x;
          const dy = ball.y - pointer.y;
          const push = 90_000 / (Math.hypot(dx, dy) + 80);
          const length = Math.hypot(dx, dy) || 1;
          ball.vx += (dx / length) * push;
          ball.vy += (dy / length) * push;
        }
      }
      state.pressed = pointer.down;
      // two half steps keep fast balls from passing through each other
      stepBalls(state.balls, pit, delta / 2);
      stepBalls(state.balls, pit, delta / 2);

      ctx.clearRect(0, 0, width, height);
      state.balls.forEach(({ x, y, r }, index) => {
        const color = colors[index % colors.length] as string;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        const light = ctx.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.04, x, y, r);
        light.addColorStop(0, "rgb(255 255 255 / 0.85)");
        light.addColorStop(0.28, "rgb(255 255 255 / 0.12)");
        light.addColorStop(0.7, "rgb(0 0 0 / 0.12)");
        light.addColorStop(1, "rgb(0 0 0 / 0.5)");
        ctx.fillStyle = light;
        ctx.fill();
      });
    },
    [count, gravity, colors],
  );

  return <canvas ref={ref} className={classes("fx-pit", className)} aria-hidden="true" />;
}
