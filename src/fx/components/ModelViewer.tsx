import { type KeyboardEvent, type PointerEvent, useMemo, useRef } from "react";

import { useCanvas } from "../canvas.js";
import { classes } from "../motion.js";

export type Mesh = {
  points: readonly (readonly [number, number, number])[];
  /** Corners per face, counter-clockwise seen from outside. */
  faces: readonly (readonly number[])[];
};

export type ModelViewerProps = {
  /** Accessible name of the model. */
  label: string;
  /** A Wavefront OBJ text (only `v` and `f` lines count) or points and faces. */
  model: string | Mesh;
  /** Turns by itself, in radians per second. */
  speed?: number;
  className?: string;
};

/** Reads vertices and faces of an OBJ file. Negative indices count from the end, as the format allows. */
export function parseObj(source: string): Mesh {
  const points: [number, number, number][] = [];
  const faces: number[][] = [];
  for (const line of source.split("\n")) {
    const [kind, ...parts] = line.trim().split(/\s+/);
    if (kind === "v") points.push([Number(parts[0]), Number(parts[1]), Number(parts[2])]);
    if (kind === "f") {
      const face = parts.map((part) => {
        const index = parseInt(part, 10);
        return index < 0 ? points.length + index : index - 1;
      });
      if (face.length > 2 && face.every((index) => points[index])) faces.push(face);
    }
  }
  return { points, faces };
}

/** Centres the mesh and scales it so that it fits into a sphere of radius 1. */
const normalise = ({ points, faces }: Mesh): Mesh => {
  const middle = [0, 1, 2].map((axis) => {
    const values = points.map((point) => point[axis]!);
    return (Math.min(...values) + Math.max(...values)) / 2;
  });
  const moved = points.map(([x, y, z]): [number, number, number] => [x - middle[0]!, y - middle[1]!, z - middle[2]!]);
  const size = Math.max(...moved.map((point) => Math.hypot(...point))) || 1;
  return { points: moved.map(([x, y, z]) => [x / size, y / size, z / size]), faces };
};

/** A small model you can turn: drag or arrow keys. Flat shaded on a 2D canvas, so it needs no 3D library. */
export function ModelViewer({ label, model, speed = 0.5, className }: ModelViewerProps) {
  const mesh = useMemo(() => normalise(typeof model === "string" ? parseObj(model) : model), [model]);
  const view = useRef({ turn: 0.6, tilt: 0.4, spin: 0 });
  const drag = useRef<{ x: number; y: number }>(null);
  const redraw = useRef<() => void>(() => undefined);

  const canvas = useCanvas(
    (frame) => {
      const paint = (): void => {
        const { ctx, width, height } = frame;
        const { turn, tilt } = view.current;
        const [sin, cos, sinT, cosT] = [Math.sin(turn), Math.cos(turn), Math.sin(tilt), Math.cos(tilt)];
        const turned = mesh.points.map(([x, y, z]) => {
          const tx = x * cos + z * sin;
          const tz = z * cos - x * sin;
          return [tx, y * cosT - tz * sinT, y * sinT + tz * cosT] as const;
        });
        const radius = Math.min(width, height) * 0.42;
        ctx.clearRect(0, 0, width, height);
        const colour = getComputedStyle(canvas.current!).color;
        // Far faces first, nearer ones paint over them
        const order = mesh.faces
          .map((face) => ({ face, depth: face.reduce((sum, at) => sum + turned[at]![2], 0) / face.length }))
          .sort((a, b) => a.depth - b.depth);
        for (const { face } of order) {
          const [a, b, c] = [turned[face[0]!]!, turned[face[1]!]!, turned[face[2]!]!];
          const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as const;
          const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]] as const;
          const normal = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]] as const;
          const length = Math.hypot(...normal) || 1;
          if (normal[2] < 0) continue;
          const light = Math.max(0, (normal[1] * 0.6 + normal[2] * 0.7 - normal[0] * 0.35) / length);
          ctx.beginPath();
          for (const at of face) {
            const [x, y, z] = turned[at]!;
            const scale = (radius * 3) / (3 - z);
            ctx.lineTo(width / 2 + x * scale, height / 2 - y * scale);
          }
          ctx.closePath();
          ctx.fillStyle = colour;
          ctx.fill();
          // Shading as a black veil over the base colour, whatever that colour is
          ctx.fillStyle = `rgba(0, 0, 0, ${(0.65 * (1 - Math.min(1, light))).toFixed(3)})`;
          ctx.fill();
        }
      };
      redraw.current = paint;
      if (!drag.current) {
        view.current.turn += (speed + view.current.spin) * frame.delta;
        view.current.spin *= 0.95;
      }
      paint();
    },
    [mesh, speed],
  );

  const rotate = (turn: number, tilt: number): void => {
    view.current.turn += turn;
    view.current.tilt = Math.min(1.4, Math.max(-1.4, view.current.tilt + tilt));
    redraw.current();
  };
  const move = (event: PointerEvent): void => {
    if (!drag.current) return;
    const dx = event.clientX - drag.current.x;
    const dy = event.clientY - drag.current.y;
    drag.current = { x: event.clientX, y: event.clientY };
    view.current.spin = dx * 0.4;
    rotate(dx * 0.01, -dy * 0.01);
  };
  const keys = (event: KeyboardEvent): void => {
    const step = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, 0.2], ArrowDown: [0, -0.2] }[event.key];
    if (!step) return;
    event.preventDefault();
    rotate(step[0]!, step[1]!);
  };

  return (
    <div className={classes("fx-model", className)}>
      <canvas
        ref={canvas}
        role="img"
        aria-label={label}
        tabIndex={0}
        onKeyDown={keys}
        onPointerDown={(event) => {
          drag.current = { x: event.clientX, y: event.clientY };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={move}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
      />
    </div>
  );
}
