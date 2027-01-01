import { type KeyboardEvent, type PointerEvent, useMemo, useRef, useState } from "react";

import { useCanvas } from "../canvas.js";
import { Pause, Play } from "../micro/icons.js";
import { LatticeLoader } from "../micro/LatticeLoader.js";
import { classes, reducedMotion } from "../motion.js";
import type { GltfDecoders } from "./gltf/decompress.js";
import { UnsupportedModelError } from "./gltf/document.js";
import type { Mesh, Point } from "./mesh.js";
import { type ModelSource, useModel } from "./useModel.js";

export type ModelViewerLabels = {
  play: string;
  pause: string;
  animation: string;
  loading: string;
  error: string;
  unsupported: string;
  empty: string;
  retry: string;
};

const LABELS: ModelViewerLabels = {
  play: "Animation abspielen",
  pause: "Animation anhalten",
  animation: "Animation",
  loading: "Modell lädt",
  error: "Das Modell konnte nicht gelesen werden.",
  unsupported: "Dieses Dateiformat wird nicht unterstützt.",
  empty: "Das Modell enthält keine Flächen.",
  retry: "Erneut versuchen",
};

const EMPTY: Mesh = { points: [], faces: [] };

export type ModelViewerProps = {
  /** Accessible name of the model. */
  label: string;
  /** A Wavefront OBJ text, a glTF file (GLB bytes or JSON with embedded data) or points and faces. Undefined while the app still fetches it. */
  model: ModelSource | undefined;
  /** Loaders for meshopt and Draco compressed glTF files, only called when a file needs them. */
  decoders?: GltfDecoders;
  /** Name of the animation to start with; without it the first one. */
  animation?: string;
  labels?: Partial<ModelViewerLabels>;
  /** Picture stretched over the faces that have texture coordinates but no picture of their own. */
  texture?: string;
  /** Turns by itself, in radians per second. */
  speed?: number;
  className?: string;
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

/** Moves points so that the middle of `samples` is the origin and they fit into a sphere of radius 1. */
const fit = (samples: readonly (readonly Point[])[]): ((points: readonly Point[]) => Point[]) => {
  const low = [Infinity, Infinity, Infinity];
  const high = [-Infinity, -Infinity, -Infinity];
  for (const points of samples) {
    for (const point of points) {
      for (let axis = 0; axis < 3; axis++) {
        low[axis] = Math.min(low[axis]!, point[axis]!);
        high[axis] = Math.max(high[axis]!, point[axis]!);
      }
    }
  }
  const [mx, my, mz] = low.map((value, axis) => (value + high[axis]!) / 2) as [number, number, number];
  let size = 0;
  for (const points of samples) for (const [x, y, z] of points) size = Math.max(size, Math.hypot(x - mx, y - my, z - mz));
  const scale = 1 / (size || 1);
  return (points) => points.map(([x, y, z]) => [(x - mx) * scale, (y - my) * scale, (z - mz) * scale]);
};

/** A small model you can turn: drag or arrow keys. Flat shaded on a 2D canvas, so it needs no 3D library. */
export function ModelViewer({ label, model, texture: skin, speed = 0.5, className, decoders, animation, labels }: ModelViewerProps) {
  const text = { ...LABELS, ...labels };
  const state = useModel(model, decoders);
  const mesh = state.status === "ready" ? state.mesh : EMPTY;
  const animations = mesh.animations ?? [];
  const [chosen, setChosen] = useState<string>();
  const clip = Math.max(0, animations.findIndex(({ name }) => name === (chosen ?? animation)));
  // Nothing moves by itself with reduced motion; the button still plays the animation
  const calm = reducedMotion();
  const [playing, setPlaying] = useState(!calm);
  const paused = animations.length > 0 && !playing;
  const clock = useRef(0);
  const redraw = useRef<() => void>(() => undefined);
  const place = useMemo(() => {
    const samples = [mesh.points];
    const duration = mesh.animations?.[clip]?.duration ?? 0;
    // An animation may reach further than the rest pose, so a few of its moments decide the size too
    for (let at = 0; at < 8 && mesh.pose; at++) samples.push(mesh.pose(clip, (duration * at) / 8));
    return fit(samples);
  }, [mesh, clip]);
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
        const duration = mesh.animations?.[clip]?.duration ?? 0;
        const points = mesh.pose ? mesh.pose(clip, clock.current % (duration || 1)) : mesh.points;
        const turned = place(points).map(([x, y, z]) => {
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
      if (playing) clock.current += frame.delta;
      if (!drag.current) {
        view.current.turn += ((paused || calm ? 0 : speed) + view.current.spin) * frame.delta;
        view.current.spin *= 0.95;
      }
      paint();
    },
    [mesh, speed, pictures, clip, playing, paused, calm, place],
    calm && playing && animations.length > 0,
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

  const failure = state.status === "error" ? state : undefined;
  return (
    <div className={classes("fx-model", className)}>
      <div className="fx-model-stage">
        <canvas
          ref={canvas}
          role="img"
          aria-label={label}
          aria-busy={state.status === "loading"}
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
        {state.status === "loading" && (
          <div className="fx-model-note">
            <LatticeLoader label={text.loading} />
          </div>
        )}
        {failure && (
          <div className="fx-model-note" role="alert">
            <p>{failure.error instanceof UnsupportedModelError ? text.unsupported : text.error}</p>
            <small>{failure.error.message}</small>
            {failure.retry && !(failure.error instanceof UnsupportedModelError) && (
              <button type="button" onClick={failure.retry}>
                {text.retry}
              </button>
            )}
          </div>
        )}
        {state.status === "ready" && mesh.faces.length === 0 && (
          <div className="fx-model-note">
            <p>{text.empty}</p>
          </div>
        )}
      </div>
      {animations.length > 0 && (
        <div className="fx-model-controls">
          <button type="button" aria-label={playing ? text.pause : text.play} title={playing ? text.pause : text.play} onClick={() => setPlaying(!playing)}>
            {playing ? <Pause /> : <Play />}
          </button>
          {animations.length > 1 && (
            <select
              aria-label={text.animation}
              value={clip}
              onChange={(event) => {
                clock.current = 0;
                setChosen(animations[Number(event.target.value)]!.name);
              }}
            >
              {animations.map(({ name }, at) => (
                <option key={at} value={at}>
                  {name}
                </option>
              ))}
            </select>
          )}
        </div>
      )}
    </div>
  );
}
