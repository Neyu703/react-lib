import { FRAGMENTS, VERTEX, type DistortionVariant } from "./distortionShaders.js";

export type DistortionSurface = {
  destroy(): void;
};

/** Squares per side of the elastic mesh. */
const MESH = 24;
/** Never more canvas pixels than this. */
const MAX_PIXELS = 1_200_000;

type Mesh = { points: Float32Array; offsets: Float32Array; speeds: Float32Array; triangles: Uint16Array };

function buildMesh(size: number): Mesh {
  const points = new Float32Array((size + 1) ** 2 * 2);
  const triangles: number[] = [];
  for (let row = 0; row <= size; row++) {
    for (let column = 0; column <= size; column++) {
      const at = row * (size + 1) + column;
      points.set([column / size, row / size], at * 2);
      if (row === size || column === size) continue;
      const below = at + size + 1;
      triangles.push(at, at + 1, below, below, at + 1, below + 1);
    }
  }
  return {
    points,
    offsets: new Float32Array(points.length),
    speeds: new Float32Array(points.length),
    triangles: new Uint16Array(triangles),
  };
}

/** Springs every point of the mesh back home; the pointer drags those near it. */
function relax(mesh: Mesh, drag: { x: number; y: number; dx: number; dy: number } | null, delta: number): void {
  const { points, offsets, speeds } = mesh;
  for (let at = 0; at < points.length; at += 2) {
    const column = points[at]!;
    const row = points[at + 1]!;
    // the rim stays put, so the picture never leaves its frame
    if (column === 0 || column === 1 || row === 0 || row === 1) continue;
    if (drag) {
      const near = Math.max(0, 1 - Math.hypot(column - drag.x, row - drag.y) / 0.25);
      speeds[at] = speeds[at]! + drag.dx * near * 9;
      speeds[at + 1] = speeds[at + 1]! + drag.dy * near * 9;
    }
    for (const axis of [at, at + 1]) {
      speeds[axis] = speeds[axis]! + (-offsets[axis]! * 130 - speeds[axis]! * 7) * delta;
      offsets[axis] = Math.max(-0.12, Math.min(0.12, offsets[axis]! + speeds[axis]! * delta));
    }
  }
}

function rgbOf(context: CanvasRenderingContext2D | null, value: string): [number, number, number] {
  // the 2d canvas turns any CSS colour into one known form
  if (context) context.fillStyle = value;
  const hex = /^#([a-f\d]{6})$/i.exec(context ? String(context.fillStyle) : value)?.[1] ?? "5b8def";
  return [0, 2, 4].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255) as [number, number, number];
}

/** Draws one distortion into the canvas until destroyed. Null without WebGL2. */
export function createDistortion(
  canvas: HTMLCanvasElement,
  variant: DistortionVariant,
  image: TexImageSource | null,
  still: boolean,
): DistortionSurface | null {
  const gl = canvas.getContext("webgl2", { premultipliedAlpha: true, antialias: true, powerPreference: "low-power" });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENTS[variant]],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const mesh = buildMesh(variant === "mesh" ? MESH : 1);
  const attribute = (name: string, data: Float32Array): WebGLBuffer => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    const location = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0);
    return buffer;
  };
  attribute("aPosition", mesh.points);
  const offsetBuffer = attribute("aOffset", mesh.offsets);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.triangles, gl.STATIC_DRAW);

  if (image) {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    for (const [name, value] of [
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    ] as const) {
      gl.texParameteri(gl.TEXTURE_2D, name, value);
    }
  }

  const at = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    time: at("uTime"),
    aspect: at("uAspect"),
    pointer: at("uPointer"),
    near: at("uNear"),
    accent: at("uAccent"),
    ripples: at("uRipples"),
    cover: at("uCover"),
  };
  const palette = document.createElement("canvas").getContext("2d");
  const pointer = { x: 0.5, y: 0.5, inside: false };
  const smooth = { x: 0.5, y: 0.5, near: 0 };
  const ripples = new Float32Array(24);
  let ripple = 0;
  let lastRipple = { x: 0, y: 0, time: 0 };
  let drag: { x: number; y: number; dx: number; dy: number } | null = null;
  // starts above 0, which marks an unused ripple
  let time = 1;
  let previous: number | undefined;
  let frame = 0;
  let onScreen = true;

  const draw = (delta: number): void => {
    const width = canvas.clientWidth || 1;
    const height = canvas.clientHeight || 1;
    const ratio = Math.min(window.devicePixelRatio || 1, Math.sqrt(MAX_PIXELS / (width * height)), 2);
    const wide = Math.round(width * ratio);
    const high = Math.round(height * ratio);
    if (canvas.width !== wide || canvas.height !== high) {
      canvas.width = wide;
      canvas.height = high;
      gl.viewport(0, 0, wide, high);
    }
    const follow = 1 - Math.exp(-delta * 8);
    smooth.x += (pointer.x - smooth.x) * follow;
    smooth.y += (pointer.y - smooth.y) * follow;
    smooth.near += ((pointer.inside ? 1 : 0) - smooth.near) * follow;
    if (variant === "mesh") {
      relax(mesh, drag, delta);
      drag = null;
      gl.bindBuffer(gl.ARRAY_BUFFER, offsetBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, mesh.offsets);
    }
    const source = image as { width?: number; height?: number } | null;
    const shape = (source?.width || width) / (source?.height || height) / (width / height);
    gl.uniform2f(uniforms.cover, Math.min(1, 1 / shape), Math.min(1, shape));
    gl.uniform1f(uniforms.time, time);
    gl.uniform1f(uniforms.aspect, width / height);
    gl.uniform2f(uniforms.pointer, smooth.x, smooth.y);
    gl.uniform1f(uniforms.near, smooth.near);
    gl.uniform3f(uniforms.accent, ...rgbOf(palette, getComputedStyle(canvas).color));
    gl.uniform3fv(uniforms.ripples, ripples);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES, mesh.triangles.length, gl.UNSIGNED_SHORT, 0);
  };

  const addRipple = (x: number, y: number): void => {
    ripples.set([x, y, time], ripple * 3);
    ripple = (ripple + 1) % 8;
    lastRipple = { x, y, time };
  };
  const move = (event: PointerEvent): void => {
    const box = canvas.getBoundingClientRect();
    const x = (event.clientX - box.left) / (box.width || 1);
    const y = (event.clientY - box.top) / (box.height || 1);
    if (pointer.inside) drag = { x, y, dx: x - pointer.x, dy: y - pointer.y };
    else Object.assign(smooth, { x, y });
    Object.assign(pointer, { x, y, inside: true });
    if (time - lastRipple.time > 0.12 && Math.hypot(x - lastRipple.x, y - lastRipple.y) > 0.06) addRipple(x, y);
  };
  const down = (event: PointerEvent): void => {
    move(event);
    addRipple(pointer.x, pointer.y);
    drag = { x: pointer.x, y: pointer.y, dx: 0, dy: 0.08 };
  };
  const leave = (): void => {
    pointer.inside = false;
  };
  const loop = (now: number): void => {
    frame = requestAnimationFrame(loop);
    if (!onScreen || document.hidden) {
      previous = undefined;
      return;
    }
    const delta = Math.min(0.05, (now - (previous ?? now)) / 1000);
    previous = now;
    time += delta;
    draw(delta);
  };

  const host = canvas.parentElement!;
  const sight =
    typeof IntersectionObserver === "undefined"
      ? undefined
      : new IntersectionObserver((entries) => {
          onScreen = entries.some((entry) => entry.isIntersecting);
        });
  sight?.observe(canvas);
  if (still) {
    time = 3;
    draw(0);
  } else {
    host.addEventListener("pointermove", move, { passive: true });
    host.addEventListener("pointerdown", down, { passive: true });
    host.addEventListener("pointerleave", leave);
    frame = requestAnimationFrame(loop);
  }

  return {
    destroy() {
      cancelAnimationFrame(frame);
      sight?.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("pointerleave", leave);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
