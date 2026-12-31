/** Original fragment shaders. Every scene gets the same uniforms and three colours. */

export type SceneId = "horizon" | "aurora" | "starfield" | "contour" | "silk" | "shards" | "fibres";

/** Ground, accent and second accent as `#rrggbb`. */
export type SceneColors = readonly [base: string, accent: string, secondary: string];

export type Scene = {
  readonly id: SceneId;
  readonly label: string;
  readonly colors: SceneColors;
  readonly fragment: string;
};

const HEADER = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uPointer;
uniform vec3 uBase;
uniform vec3 uAccent;
uniform vec3 uSecondary;

out vec4 fragColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise(p);
    p *= 2.03;
    amplitude *= 0.5;
  }
  return value;
}
`;

// Perspective grid under a slit sun; the sun leans towards the pointer.
const HORIZON = `${HEADER}
void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  float aspect = uResolution.x / uResolution.y;
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y);
  float horizon = 0.42;
  vec3 color = mix(mix(uBase, uAccent, 0.3), uBase, smoothstep(horizon, 1.0, uv.y));

  vec2 centre = vec2((uPointer.x - 0.5) * 0.12, horizon + 0.17 + (uPointer.y - 0.5) * 0.03);
  float distance = length(p - centre);
  float height = p.y - centre.y;
  float slit = step(0.0, height) + step(0.35, fract(height * 26.0 - uTime * 0.25));
  float sun = smoothstep(0.205, 0.2, distance) * clamp(slit, 0.0, 1.0);
  color += uAccent * exp(-distance * 5.0) * 0.35;
  color = mix(color, mix(uAccent, vec3(1.0, 0.85, 0.45), smoothstep(-0.2, 0.2, height)), sun * 0.85);

  float ridge = horizon + 0.14 * noise(vec2(p.x * 3.0 + 7.0, 1.0)) * smoothstep(0.12, 0.6, abs(p.x));
  if (uv.y < ridge && uv.y >= horizon) color = mix(uBase, uAccent, 0.06);
  color += uSecondary * smoothstep(0.004, 0.0, abs(uv.y - ridge)) * 0.5;

  if (uv.y < horizon) {
    float depth = 0.12 / (horizon - uv.y + 0.001);
    vec2 cell = vec2(p.x * depth * 5.0, depth * 3.0 + uTime * 0.6);
    vec2 lines = abs(fract(cell) - 0.5) / max(fwidth(cell), vec2(0.001));
    float grid = 1.0 - clamp(min(lines.x, lines.y), 0.0, 1.0);
    float fade = smoothstep(0.0, 0.16, horizon - uv.y);
    color = mix(uBase, mix(uSecondary, uAccent, uv.y / horizon), grid * fade * 0.6);
  }
  color += uAccent * exp(-abs(uv.y - horizon) * 90.0) * 0.4;
  fragColor = vec4(color, 1.0);
}
`;

// Three curtains of light that bend away from the pointer.
const AURORA = `${HEADER}
void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  float aspect = uResolution.x / uResolution.y;
  float x = uv.x * aspect;
  float near = exp(-pow((uv.x - uPointer.x) * 4.0, 2.0));
  vec3 color = uBase;

  for (int i = 0; i < 3; i++) {
    float layer = float(i);
    float wave = fbm(vec2(x * 1.4 + layer * 7.3 + uTime * 0.04, uTime * 0.03 + layer));
    float line = 0.3 + layer * 0.14 + wave * 0.34 + near * (uPointer.y - 0.5) * 0.14;
    float above = uv.y - line;
    float curtain = above > 0.0 ? exp(-above * 5.0) : exp(above * 38.0);
    float rays = 0.45 + 0.55 * noise(vec2(x * 16.0 + wave * 9.0 + layer * 3.0, uTime * 0.18));
    color += mix(uAccent, uSecondary, layer * 0.5) * curtain * rays * 0.32;
  }
  color += vec3(step(0.997, hash(floor(gl_FragCoord.xy / 2.0)))) * uv.y * 0.3;
  fragColor = vec4(color, 1.0);
}
`;

// Three star layers with parallax against the pointer, over a soft nebula.
const STARFIELD = `${HEADER}
void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  vec2 shift = uPointer - 0.5;
  float cloud = fbm(p * 1.8 + vec2(uTime * 0.012, 0.0) + shift * 0.2);
  vec3 color = mix(uBase, mix(uAccent, uSecondary, fbm(p * 1.1 - 3.0)), pow(cloud, 3.0) * 0.6);

  for (int i = 0; i < 3; i++) {
    float layer = float(i) + 1.0;
    vec2 q = p * (9.0 + layer * 7.0) + shift * layer * 1.4 + vec2(uTime * 0.05 * layer, 0.0);
    vec2 cell = floor(q);
    float seed = hash(cell + layer * 17.0);
    vec2 offset = fract(q) - 0.5 - (vec2(hash(cell + 2.0), hash(cell + 5.0)) - 0.5) * 0.7;
    float twinkle = 0.65 + 0.35 * sin(uTime * (0.6 + seed * 2.0) + seed * 40.0);
    float star = step(0.82, seed) * smoothstep(0.13, 0.0, length(offset)) * twinkle;
    color += mix(vec3(1.0), seed > 0.91 ? uAccent : uSecondary, 0.55) * star * (0.45 + layer * 0.15);
  }
  fragColor = vec4(color, 1.0);
}
`;

// Height lines of a slowly shifting landscape; the pointer raises a hill.
const CONTOUR = `${HEADER}
void main() {
  float aspect = uResolution.x / uResolution.y;
  vec2 p = gl_FragCoord.xy / uResolution.y;
  vec2 pointer = uPointer * vec2(aspect, 1.0);
  float height = fbm(p * 2.2 + vec2(uTime * 0.025, -uTime * 0.018));
  height += 0.22 * exp(-dot(p - pointer, p - pointer) * 18.0);
  float level = height * 14.0;
  float line = 1.0 - clamp(abs(fract(level) - 0.5) / max(fwidth(level), 0.001), 0.0, 1.0);
  vec3 ink = mix(uSecondary, uAccent, smoothstep(0.3, 0.7, height));
  vec3 color = mix(uBase, ink, 0.06 * height) + ink * line * 0.42;
  fragColor = vec4(color, 1.0);
}
`;

// Domain-warped noise that folds like silk and follows the pointer.
const SILK = `${HEADER}
void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y * 1.6;
  float time = uTime * 0.05;
  vec2 warp = vec2(fbm(p + time), fbm(p + vec2(5.2, 1.3) - time));
  float fold = fbm(p + 2.6 * warp + (uPointer - 0.5) * 0.8);
  float sheen = pow(0.5 + 0.5 * sin(fold * 14.0 + warp.x * 4.0), 3.0);
  vec3 color = mix(uBase, uAccent, smoothstep(0.25, 0.7, fold) * 0.5);
  color = mix(color, uSecondary, smoothstep(0.3, 0.7, warp.y) * 0.45);
  color += mix(uAccent, uSecondary, warp.x) * sheen * fold * 0.34;
  fragColor = vec4(color, 1.0);
}
`;

// Two depths of slowly turning glass splinters that drift and step aside from the pointer.
const SHARDS = `${HEADER}
void main() {
  float aspect = uResolution.x / uResolution.y;
  vec2 p = gl_FragCoord.xy / uResolution.y;
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec2 pointer = uPointer * vec2(aspect, 1.0);
  vec2 away = p - pointer;
  p += away * exp(-dot(away, away) * 14.0) * 0.22;
  vec3 color = mix(uBase, uSecondary, 0.08 * fbm(p * 1.3 + uTime * 0.02));
  float course = 0.5 + 0.22 * sin(p.x * 2.4 - uTime * 0.18) + 0.08 * sin(p.x * 5.0 + uTime * 0.11);
  float stream = exp(-pow((p.y - course) * 3.4, 2.0));
  color += mix(uAccent, uSecondary, uv.x) * stream * 0.07;

  for (int i = 0; i < 2; i++) {
    float layer = float(i) + 1.0;
    vec2 q = p * (7.0 + layer * 6.0) - vec2(uTime * 0.14 * layer, 0.06 * sin(uTime * 0.2));
    vec2 cell = floor(q);
    float seed = hash(cell + layer * 31.0);
    float angle = seed * 6.28 + uTime * (seed - 0.5) * 0.5;
    mat2 turn = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
    vec2 local = turn * (fract(q) - 0.5 - (vec2(hash(cell + 3.0), hash(cell + 9.0)) - 0.5) * 0.3);
    float edge = abs(local.x) * 3.2 + abs(local.y) * 1.25 - 0.42;
    float present = step(1.0 - stream * 0.92, seed);
    float body = smoothstep(0.02, -0.02, edge) * present;
    float rim = smoothstep(0.05, 0.0, abs(edge)) * present;
    vec3 tone = mix(uAccent, uSecondary, hash(cell + 13.0));
    float facet = 0.35 + 0.65 * smoothstep(-0.12, 0.12, local.x + local.y * 0.3);
    color = mix(color, mix(tone, vec3(1.0), 0.18) * facet, body * (0.35 + layer * 0.22));
    color += tone * rim * (0.12 + layer * 0.1);
  }
  fragColor = vec4(color, 1.0);
}
`;

// Thin glowing strands that sway like smoke and gather around the pointer.
const FIBRES = `${HEADER}
void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  vec2 pointer = (uPointer - 0.5) * vec2(uResolution.x / uResolution.y, 1.0);
  float time = uTime * 0.12;
  float pull = exp(-pow((p.x - pointer.x) * 2.5, 2.0));
  vec3 color = uBase + uAccent * exp(-dot(p, p) * 4.0) * 0.45;
  float twist = sin(length(p) * 5.0 - time * 8.0) * 0.12;
  p = mat2(cos(twist), -sin(twist), sin(twist), cos(twist)) * p;

  for (int i = 0; i < 9; i++) {
    float strand = float(i) / 8.0;
    float drift = fbm(vec2(p.x * 1.7 + strand * 4.0 - time, time * 0.6 + strand * 9.0)) - 0.5;
    float y = (strand - 0.5) * 0.55 + drift * 0.7 + 0.08 * sin(p.x * 3.0 + time * 4.0 + strand * 6.0);
    y = mix(y, pointer.y + (strand - 0.5) * 0.12, pull * 0.45);
    float distance = abs(p.y - y);
    float glow = 0.0016 / (distance + 0.0025) + 0.05 * exp(-distance * 26.0);
    color += mix(uAccent, uSecondary, strand) * glow * 0.45;
  }
  fragColor = vec4(1.0 - (1.0 - color) * exp(-color * 0.15), 1.0);
}
`;

export const SCENES: readonly Scene[] = [
  { id: "horizon", label: "Horizont", colors: ["#1d1a2b", "#ff2e9a", "#36f9f6"], fragment: HORIZON },
  { id: "aurora", label: "Polarlicht", colors: ["#07121c", "#1fe0a0", "#7450c6"], fragment: AURORA },
  { id: "starfield", label: "Sternenfeld", colors: ["#090a14", "#b69cff", "#36f9f6"], fragment: STARFIELD },
  { id: "contour", label: "Höhenlinien", colors: ["#0d1610", "#cff367", "#2fb8a0"], fragment: CONTOUR },
  { id: "silk", label: "Seide", colors: ["#14081a", "#ff4d6d", "#5a3fd6"], fragment: SILK },
  { id: "shards", label: "Glassplitter", colors: ["#0d0b1a", "#ff7edb", "#36f9f6"], fragment: SHARDS },
  { id: "fibres", label: "Geisterfasern", colors: ["#0b0a18", "#3437a0", "#8c5cff"], fragment: FIBRES },
];

export function sceneOf(id: SceneId): Scene {
  return SCENES.find((scene) => scene.id === id) as Scene;
}

/** The same scene for a whole local calendar day, the next one the day after. */
export function sceneOfDay(date: Date): Scene {
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
  return SCENES[day % SCENES.length] as Scene;
}
