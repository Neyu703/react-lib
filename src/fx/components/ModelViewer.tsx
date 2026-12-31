import { type KeyboardEvent, type PointerEvent, useMemo, useRef } from "react";

import { useCanvas } from "../canvas.js";
import { classes } from "../motion.js";
import { type Mesh, parseGltf, parseObj } from "./mesh.js";

export type ModelViewerProps = {
  /** Accessible name of the model. */
  label: string;
  /** A Wavefront OBJ text, a glTF file (GLB bytes or JSON with embedded data) or points and faces. */
  model: string | ArrayBuffer | Mesh;
  /** Picture stretched over the faces that have texture coordinates but no picture of their own. */
  texture?: string;
  /** Turns by itself, in radians per second. */
  speed?: number;
  className?: string;
};

const read = (model: string | ArrayBuffer | Mesh): Mesh => {
  if (model instanceof ArrayBuffer) return parseGltf(model);
  if (typeof model !== "string") return model;
  return model.trimStart().startsWith("{") ? parseGltf(model) : parseObj(model);
};

/** Stretches the triangle `uv` of a picture over the triangle `to` on the canvas. */
const texture = (ctx: CanvasRenderingContext2D, image: HTMLImageElement, uv: number[][], to: number[][]): void => {
  const [[u0, v0], [u1, v1], [u2, v2]] = uv.map(([u, v]) => [u! * image.width, v! * image.height]) as [number, number][] as [
    [number, number],
    [number, number],
    [number, number],
  ];
  const [[x0, y0], [x1, y1], [x2, y2]] = to as [[number, number], [number, number], [number, number]];
  const det = (u1 - u0) * (v2 - v0) - (u2 - u0) * (v1 - v0);
  if (!det) return;
  const a = ((x1 - x0) * (v2 - v0) - (x2 - x0) * (v1 - v0)) / det;
  const b = ((y1 - y0) * (v2 - v0) - (y2 - y0) * (v1 - v0)) / det;
  const c = ((x2 - x0) * (u1 - u0) - (x1 - x0) * (u2 - u0)) / det;
  const d = ((y2 - y0) * (u1 - u0) - (y1 - y0) * (u2 - u0)) / det;
  ctx.save();
  ctx.clip();
  ctx.transform(a, b, c, d, x0 - a * u0 - c * v0, y0 - b * u0 - d * v0);
  ctx.drawImage(image, 0, 0);
  ctx.restore();
};

/** Centres the mesh and scales it so that it fits into a sphere of radius 1. */
const normalise = (mesh: Mesh): Mesh => {
  const { points } = mesh;
  const middle = [0, 1, 2].map((axis) => {
    const values = points.map((point) => point[axis]!);
    return (Math.min(...values) + Math.max(...values)) / 2;
  });
  const moved = points.map(([x, y, z]): [number, number, number] => [x - middle[0]!, y - middle[1]!, z - middle[2]!]);
  const size = Math.max(...moved.map((point) => Math.hypot(...point))) || 1;
  return { ...mesh, points: moved.map(([x, y, z]) => [x / size, y / size, z / size]) };
};

/** A small model you can turn: drag or arrow keys. Flat shaded on a 2D canvas, so it needs no 3D library. */
export function ModelViewer({ label, model, texture: skin, speed = 0.5, className }: ModelViewerProps) {
  const redraw = useRef<() => void>(() => undefined);
  const mesh = useMemo(() => normalise(read(model)), [model]);
  const pictures = useMemo(() => {
    const images = new Map<string, HTMLImageElement>();
    for (const source of [skin, ...(mesh.faceTextures ?? [])]) {
      if (!source || images.has(source)) continue;
      const image = new Image();
      // Without the loop (reduced motion) nothing else would draw the picture once it has arrived
      image.onload = () => redraw.current();
      image.src = source;
      images.set(source, image);
    }
    return images;
  }, [mesh, skin]);
  const view = useRef({ turn: 0.6, tilt: 0.4, spin: 0 });
  const drag = useRef<{ x: number; y: number }>(null);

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
          .map((face, at) => ({ face, at, depth: face.reduce((sum, at) => sum + turned[at]![2], 0) / face.length }))
          .sort((a, b) => a.depth - b.depth);
        for (const { face, at: index } of order) {
          const [a, b, c] = [turned[face[0]!]!, turned[face[1]!]!, turned[face[2]!]!];
          const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as const;
          const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]] as const;
          const normal = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]] as const;
          const length = Math.hypot(...normal) || 1;
          if (normal[2] < 0) continue;
          const light = Math.max(0, (normal[1] * 0.6 + normal[2] * 0.7 - normal[0] * 0.35) / length);
          const screen = face.map((corner) => {
            const [x, y, z] = turned[corner]!;
            const scale = (radius * 3) / (3 - z);
            return [width / 2 + x * scale, height / 2 - y * scale];
          });
          const trace = (points: number[][]): void => {
            ctx.beginPath();
            for (const [x, y] of points) ctx.lineTo(x!, y!);
            ctx.closePath();
          };
          trace(screen);
          ctx.fillStyle = mesh.faceColours?.[index] ?? colour;
          ctx.fill();
          const corners = mesh.faceUvs?.[index];
          const image = pictures.get(mesh.faceTextures?.[index] ?? skin ?? "");
          if (corners && image?.complete && image.width) {
            // A face with more corners is a fan of triangles around its first one
            for (let at = 1; at + 1 < screen.length; at++) {
              const fan = [0, at, at + 1];
              trace(fan.map((corner) => screen[corner]!));
              texture(ctx, image, fan.map((corner) => [...mesh.uvs![corners[corner]!]!]), fan.map((corner) => screen[corner]!));
            }
            trace(screen);
          }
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
    [mesh, speed, pictures],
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
