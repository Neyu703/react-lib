import type { SceneColors } from "./scenes.js";

export type RenderSettings = {
  colors: SceneColors;
  /** Factor on the scene's own pace. */
  speed: number;
  /** Upper bound of frames per second. */
  fps: number;
  /** Canvas pixels per CSS pixel. */
  renderScale: number;
  paused: boolean;
  /** How strongly the scene stands out from its ground, 0 to 1. */
  intensity: number;
  /** Which of the scene's looks is drawn. */
  variant: number;
  /** Whether the pointer moves the scene. */
  interactive: boolean;
  /** Picture some scenes draw over, from the same origin or served with CORS. */
  image?: string | undefined;
};

export type Renderer = {
  update(settings: RenderSettings): void;
  destroy(): void;
};

/** Never more canvas pixels than this, whatever the window and the scale. */
const MAX_PIXELS = 2_000_000;
/** A ground brighter than this is paper. */
const LIGHT_FROM = 0.55;
/** The moment shown when the scene stands still. */
const STILL_TIME = 12;
/** An age no scene still draws a press at. */
const LONG_AGO = 1000;

const VERTEX = `#version 300 es
void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}
`;

/**
 * Wraps a scene's `main` so that every scene gets intensity and a light ground. On a light
 * ground the scene is drawn over black and its light is then laid onto the paper as ink.
 */
const FINISH = `
uniform float uIntensity;
uniform vec3 uPaper;

void main() {
  scene();
  vec3 color = clamp(fragColor.rgb, 0.0, 1.0);
  if (uLight > 0.5 && uHasImage < 0.5) {
    float ink = max(max(color.r, color.g), color.b);
    color = mix(uPaper, color / max(ink, 0.001) * 0.72, clamp(pow(ink, 0.8) * 1.1, 0.0, 1.0));
  }
  fragColor = vec4(mix(uLight > 0.5 ? uPaper : uBase, color, uIntensity), 1.0);
}
`;

export const finish = (fragment: string): string =>
  fragment.replace("void main()", "void scene()") + FINISH;

export function hexToRgb(hex: string): [number, number, number] {
  const match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex.trim());
  if (!match) return [0, 0, 0];
  return [1, 2, 3].map((at) => parseInt(match[at] as string, 16) / 255) as [number, number, number];
}

function buildProgram(gl: WebGL2RenderingContext, fragment: string): WebGLProgram {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type) as WebGLShader;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`Background shader failed: ${gl.getProgramInfoLog(program)}`);
  }
  return program;
}

/**
 * Draws one fragment shader over the canvas. Runs only while the canvas is on screen, the tab is
 * visible and motion is wanted. Throws without WebGL2.
 */
export function createRenderer(
  canvas: HTMLCanvasElement,
  fragment: string,
  initial: RenderSettings,
): Renderer {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    powerPreference: "low-power",
  });
  if (!gl) throw new Error("WebGL2 is not available");

  const names = {
    resolution: "uResolution",
    time: "uTime",
    pointer: "uPointer",
    base: "uBase",
    accent: "uAccent",
    secondary: "uSecondary",
    paper: "uPaper",
    light: "uLight",
    intensity: "uIntensity",
    variant: "uVariant",
    click0: "uClick0",
    click1: "uClick1",
    click2: "uClick2",
    click3: "uClick3",
    press: "uPress",
    travel: "uTravel",
    hasImage: "uHasImage",
    imageAspect: "uImageAspect",
  } as const;
  const source = finish(fragment);
  const prepare = () => {
    const program = buildProgram(gl, source);
    gl.useProgram(program);
    return Object.fromEntries(
      Object.entries(names).map(([key, name]) => [key, gl.getUniformLocation(program, name)]),
    ) as Record<keyof typeof names, WebGLUniformLocation | null>;
  };
  let uniforms = prepare();
  let lost = false;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let settings = initial;
  let frame = 0;
  let previous = 0;
  let elapsed = 0;
  let onScreen = true;
  const pointer = [0.5, 0.5];
  const target = [0.5, 0.5];
  const clicks = [0, 1, 2, 3].map(() => ({ x: 0, y: 0, age: LONG_AGO }));
  let nextClick = 0;
  let held = false;
  let press = 0;
  let boost = 0;
  let picture: HTMLImageElement | null = null;
  let wanted: string | undefined;

  const upload = () => {
    if (!picture || lost) return;
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    // no mipmaps and clamped edges, so any picture size is allowed
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };

  const load = (source: string | undefined) => {
    if (source === wanted) return;
    wanted = source;
    picture = null;
    if (!source) return;
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      if (source !== wanted) return;
      picture = image;
      upload();
      draw();
    };
    image.src = source;
  };

  const running = () =>
    !lost && onScreen && !document.hidden && !settings.paused && !reducedMotion.matches;

  const draw = () => {
    if (lost) return;
    const [base, accent, secondary] = settings.colors.map(hexToRgb) as [
      [number, number, number],
      [number, number, number],
      [number, number, number],
    ];
    gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
    gl.uniform1f(uniforms.time, reducedMotion.matches ? STILL_TIME : elapsed);
    gl.uniform2f(uniforms.pointer, pointer[0] as number, pointer[1] as number);
    const isLight = 0.299 * base[0] + 0.587 * base[1] + 0.114 * base[2] > LIGHT_FROM;
    const ground: [number, number, number] = isLight ? [0, 0, 0] : base;
    gl.uniform3f(uniforms.base, ...ground);
    gl.uniform3f(uniforms.paper, ...base);
    gl.uniform1f(uniforms.light, isLight ? 1 : 0);
    gl.uniform1f(uniforms.intensity, Math.min(1, Math.max(0, settings.intensity)));
    gl.uniform1f(uniforms.variant, settings.variant);
    clicks.forEach((click, index) => {
      gl.uniform3f(uniforms[`click${index}` as "click0"], click.x, click.y, click.age);
    });
    gl.uniform1f(uniforms.press, press);
    gl.uniform1f(uniforms.travel, (reducedMotion.matches ? STILL_TIME : elapsed) + boost);
    gl.uniform1f(uniforms.hasImage, picture ? 1 : 0);
    gl.uniform1f(uniforms.imageAspect, picture ? picture.width / picture.height : 1);
    gl.uniform3f(uniforms.accent, ...accent);
    gl.uniform3f(uniforms.secondary, ...secondary);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const loop = (now: number) => {
    frame = requestAnimationFrame(loop);
    const passed = now - previous;
    if (passed < 1000 / settings.fps - 0.5) return;
    previous = now;
    // a long gap (first frame, stalled tab) must not make the scene jump
    const seconds = Math.min(passed / 1000, 0.1);
    elapsed += seconds * settings.speed;
    for (const click of clicks) click.age = Math.min(LONG_AGO, click.age + seconds * settings.speed);
    press += ((held && settings.interactive ? 1 : 0) - press) * (1 - Math.exp(-seconds * 4));
    boost += seconds * settings.speed * press * 2.5;
    const ease = 1 - Math.exp(-seconds * 6);
    for (const axis of [0, 1]) {
      const goal = settings.interactive ? (target[axis] as number) : 0.5;
      pointer[axis] = (pointer[axis] as number) + (goal - (pointer[axis] as number)) * ease;
    }
    draw();
  };

  const schedule = () => {
    if (running()) {
      if (!frame) frame = requestAnimationFrame(loop);
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };

  const resize = () => {
    const width = Math.max(1, canvas.clientWidth * settings.renderScale);
    const height = Math.max(1, canvas.clientHeight * settings.renderScale);
    const shrink = Math.min(1, Math.sqrt(MAX_PIXELS / (width * height)));
    canvas.width = Math.round(width * shrink);
    canvas.height = Math.round(height * shrink);
    gl.viewport(0, 0, canvas.width, canvas.height);
    draw();
  };

  const move = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    target[0] = (event.clientX - box.left) / box.width;
    target[1] = 1 - (event.clientY - box.top) / box.height;
  };

  const pressed = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = 1 - (event.clientY - box.top) / box.height;
    if (!settings.interactive || !(x >= 0 && x <= 1 && y >= 0 && y <= 1)) return;
    held = true;
    clicks[nextClick] = { x, y, age: 0 };
    nextClick = (nextClick + 1) % clicks.length;
  };
  const released = () => {
    held = false;
  };

  const motionChanged = () => {
    draw();
    schedule();
  };

  const contextLost = (event: Event) => {
    event.preventDefault(); // without it the browser never hands the context back
    lost = true;
    schedule();
  };
  const contextRestored = () => {
    uniforms = prepare();
    lost = false;
    upload();
    resize();
    schedule();
  };
  canvas.addEventListener("webglcontextlost", contextLost);
  canvas.addEventListener("webglcontextrestored", contextRestored);

  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  const sight = new IntersectionObserver((entries) => {
    onScreen = entries.some((entry) => entry.isIntersecting);
    schedule();
  });
  sight.observe(canvas);
  document.addEventListener("visibilitychange", schedule);
  reducedMotion.addEventListener("change", motionChanged);
  // the canvas sits behind the page, so the pointer is read from the window
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("pointerdown", pressed, { passive: true });
  window.addEventListener("pointerup", released);
  window.addEventListener("pointercancel", released);

  load(settings.image);
  resize();
  schedule();

  return {
    update(next) {
      const rescaled = next.renderScale !== settings.renderScale;
      settings = next;
      load(next.image);
      if (rescaled) resize();
      else draw();
      schedule();
    },
    destroy() {
      cancelAnimationFrame(frame);
      canvas.removeEventListener("webglcontextlost", contextLost);
      canvas.removeEventListener("webglcontextrestored", contextRestored);
      sizes.disconnect();
      sight.disconnect();
      document.removeEventListener("visibilitychange", schedule);
      reducedMotion.removeEventListener("change", motionChanged);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", pressed);
      window.removeEventListener("pointerup", released);
      window.removeEventListener("pointercancel", released);
      wanted = undefined;
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
