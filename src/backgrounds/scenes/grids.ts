import { HEADER } from "../glsl.js";
import type { Scene } from "../scenes.js";

// A field of dots: pushed aside by the pointer, or lit and swelling under it.
const DOTS = `${HEADER}
void main() {
  int look = int(uVariant);
  float aspect = uResolution.x / uResolution.y;
  vec2 p = gl_FragCoord.xy / uResolution.y;
  vec2 m = uPointer * vec2(aspect, 1.0);
  vec2 away = p - m;
  float near = exp(-dot(away, away) * 18.0);
  if (look == 0) p -= away * near * 0.55;
  vec2 q = p * 26.0;
  vec2 cell = floor(q);
  float wave = 0.5 + 0.5 * sin(length(cell / 26.0 - vec2(aspect, 1.0) * 0.5) * 11.0 - uTime * 1.1);
  float radius = look == 0 ? 0.075 + 0.06 * wave * wave + near * 0.05 : 0.07 + near * 0.24 + 0.03 * wave;
  float d = length(fract(q) - 0.5);
  float dot_ = 1.0 - smoothstep(radius, radius + fwidth(d) * 1.5, d);
  vec3 tone = duo(cell.x / (26.0 * aspect) + 0.15 * wave);
  vec3 color = uBase + tone * dot_ * (0.24 + 0.34 * wave * wave + near * 0.7) + tone * near * 0.05;
  fragColor = vec4(color, 1.0);
}
`;

// Lines on a grid: shapes drifting diagonally, a ripple, a scanning beam or a bent lens.
const GRID = `${HEADER}
void main() {
  int look = int(uVariant);
  float aspect = uResolution.x / uResolution.y;
  vec2 p = gl_FragCoord.xy / uResolution.y;
  vec2 m = uPointer * vec2(aspect, 1.0);
  vec2 away = p - m;
  float near = exp(-dot(away, away) * 12.0);
  if (look == 1) {
    float d = length(p - vec2(aspect, 1.0) * 0.5);
    p += normalize(p - vec2(aspect, 1.0) * 0.5 + 0.0001) * sin(d * 30.0 - uTime * 2.0) * 0.008;
    p += away * near * 0.2 * sin(length(away) * 40.0 - uTime * 3.0);
  }
  if (look == 3) p -= away * near * 0.45;
  vec2 q = p * 11.0 + (look == 0 ? vec2(-uTime * 0.25, -uTime * 0.18) : vec2(0.0));
  vec2 f = fract(q) - 0.5;
  float lines = max(stroke(abs(f.x) - 0.5, 0.012), stroke(abs(f.y) - 0.5, 0.012));
  vec3 color = uBase + uSecondary * lines * (0.17 + near * 0.45);
  float pick = hash(floor(q));
  if (look == 0) {
    float size = max(abs(f.x), abs(f.y));
    float lit = step(0.86, pick) * (0.5 + 0.5 * sin(uTime * 0.8 + pick * 60.0));
    color += uAccent * smoothstep(0.46, 0.44, size) * (lit * 0.28 + near * 0.18);
  }
  if (look == 2) {
    float scan = fract(uTime * 0.12);
    float behind = gl_FragCoord.y / uResolution.y - (1.0 - scan);
    float beam = exp(-abs(behind) * 90.0) + step(0.0, behind) * exp(-behind * 9.0) * 0.35;
    color += uAccent * beam * (0.25 + lines * 0.9);
  }
  color += uAccent * near * lines * 0.35;
  if (uHasImage > 0.5) {
    // cover the box with the picture, then let single cells slip away from the pointer
    vec2 shown = p - away * near * (look == 3 ? 0.0 : 0.12) - away * near * 0.4 * (hash(floor(q)) - 0.5);
    vec2 size = vec2(max(aspect, uImageAspect), max(1.0, aspect / uImageAspect));
    vec2 at = (shown - 0.5 * vec2(aspect, 1.0)) / size + 0.5;
    vec3 photo = vec3(texture(uImage, at + vec2(near * 0.006, 0.0)).r, texture(uImage, at).g, texture(uImage, at - vec2(near * 0.006, 0.0)).b);
    color = photo + uSecondary * lines * (0.05 + near * 0.3);
  }
  fragColor = vec4(color, 1.0);
}
`;

// Walls of tiles: sliding cards, squares that breathe, thin turning slats or a foil mosaic.
const TILES = `${HEADER}
void main() {
  int look = int(uVariant);
  float aspect = uResolution.x / uResolution.y;
  vec2 p = gl_FragCoord.xy / uResolution.y;
  vec2 m = uPointer * vec2(aspect, 1.0);
  float near = exp(-dot(p - m, p - m) * 10.0);
  float t = uTime * 0.2;
  vec3 color = uBase;
  if (look == 0) {
    vec2 q = rot(-0.22) * p * vec2(3.2, 5.0);
    float row = floor(q.y);
    q.x += (mod(row, 2.0) < 1.0 ? 1.0 : -1.0) * (t * 0.8 + (uPointer.x - 0.5) * 0.8) + row * 0.37;
    vec2 f = fract(q) - 0.5;
    float d = length(max(abs(f) - vec2(0.36, 0.3), 0.0)) - 0.08;
    float seed = hash(floor(q));
    float card = smoothstep(0.015, -0.015, d);
    color = mix(color, mix(uBase, duo(seed), 0.14 + 0.22 * step(0.7, seed)), card);
    color += duo(seed) * stroke(d, 0.004) * (0.18 + near * 0.5);
  } else if (look == 1) {
    vec2 q = p * 14.0;
    vec2 cell = floor(q);
    float breath = 0.5 + 0.5 * sin(t * 4.0 + fbm(cell * 0.18 - t * 0.5) * 14.0);
    float size = 0.08 + 0.36 * breath * breath + near * 0.1;
    vec2 f = rot(near * 1.2) * (fract(q) - 0.5);
    float square = smoothstep(0.03, -0.03, max(abs(f.x), abs(f.y)) - size);
    color += duo(fbm(cell * 0.1 + t * 0.3) * 2.0 - 0.5) * square * (0.1 + 0.32 * breath + near * 0.3);
  } else if (look == 2) {
    vec2 q = p * vec2(30.0, 6.0);
    vec2 cell = floor(q);
    float turn = 0.5 + 0.5 * sin(t * 3.0 + cell.x * 0.35 + cell.y * 0.9 - near * 3.0);
    vec2 f = fract(q) - 0.5;
    float slat = smoothstep(0.06, -0.06, abs(f.x) - 0.06 - 0.34 * turn) * smoothstep(0.5, 0.42, abs(f.y));
    color += duo(cell.x / (30.0 * aspect)) * slat * (0.08 + 0.4 * turn * turn + near * 0.2);
  } else {
    vec2 q = p * 10.0;
    vec2 cell = floor(q);
    float seed = hash(cell);
    // one sheet of light sweeping the foil, every tile tipped a little differently
    float sweep = dot(cell / 10.0 - m, vec2(3.2, 2.2)) + seed * 0.9 - t * 3.0;
    vec3 foil = 0.5 + 0.5 * cos(sweep * 1.6 + vec3(0.0, 2.1, 4.2));
    float shine = pow(0.5 + 0.5 * sin(sweep * 2.0), 5.0);
    vec2 f = fract(q) - 0.5;
    float tile = smoothstep(0.47, 0.44, max(abs(f.x), abs(f.y)));
    float bevel = 0.7 + 0.6 * (f.y - f.x);
    color = mix(color, mix(duo(cell.x / (10.0 * aspect)), foil, 0.55) * bevel, (0.06 + shine * 0.42 + near * 0.25) * tile);
  }
  fragColor = vec4(color, 1.0);
}
`;

export const GRID_SCENES: readonly Scene[] = [
  { id: "dots", label: "Punktfeld", colors: ["#0a0b14", "#8c5cff", "#36f9f6"], fragment: DOTS, variants: ["push", "swell"] },
  { id: "grid", label: "Raster", colors: ["#080d14", "#36f9f6", "#6c7cff"], fragment: GRID, variants: ["shapes", "ripple", "scan", "lens"] },
  { id: "tiles", label: "Kacheln", colors: ["#0c0a16", "#ff7edb", "#5ad1ff"], fragment: TILES, variants: ["cards", "squares", "slats", "holo"] },
];
