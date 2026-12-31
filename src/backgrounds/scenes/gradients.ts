import { HEADER } from "../glsl.js";
import type { Scene } from "../scenes.js";

// Colour fields that wander and blend; grain, hard bends or a pearly sheen on top.
const MESH = `${HEADER}
void main() {
  int look = int(uVariant);
  vec2 p = centred();
  float t = uTime * 0.11;
  vec2 q = p + 0.28 * vec2(fbm(p * 1.4 + t), fbm(p * 1.4 - t + 4.0)) - 0.14;
  if (look == 1) q += 0.22 * vec2(sin(q.y * 7.0 + t * 5.0), sin(q.x * 5.0 - t * 4.0));
  vec3 color = uBase;
  float total = 0.0;
  for (int i = 0; i < 5; i++) {
    float n = float(i);
    vec2 at = i == 4 ? mouse() : vec2(0.8 * sin(t * (0.7 + n * 0.13) + n * 2.1), 0.45 * cos(t * (0.9 + n * 0.11) + n * 3.3));
    float w = exp(-dot(q - at, q - at) * (look == 1 ? 7.0 : 4.0));
    vec3 tone = mod(n, 3.0) < 0.5 ? uAccent : mod(n, 3.0) < 1.5 ? uSecondary : mix(uAccent, uSecondary, 0.5) * 0.45;
    color = mix(color, tone, w * 0.85);
    total += w;
  }
  if (look == 2) {
    float film = total * 2.6 + fbm(q * 3.0 + t) * 4.0;
    vec3 pearl = 0.5 + 0.5 * cos(film + vec3(0.0, 2.1, 4.2));
    color = mix(color, color * 0.55 + pearl * 0.5, smoothstep(0.1, 0.9, total) * 0.65);
  }
  color += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * (look == 0 ? 0.11 : 0.025);
  fragColor = vec4(color * 0.82 + uBase * 0.18, 1.0);
}
`;

// Soft clouds of colour, or a dark veil with a few bright folds.
const VEIL = `${HEADER}
void main() {
  int look = int(uVariant);
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec2 p = centred() * 1.3;
  float t = uTime * 0.06;
  vec2 pull = (uPointer - 0.5) * 0.35;
  float a = fbm(p * vec2(0.9, 1.6) + vec2(t, -t * 0.6) + pull);
  float b = fbm(p * 1.7 + a * 2.2 - t);
  vec3 color = uBase;
  if (look == 0) {
    color = mix(color, duo(b * 1.6 - 0.3), smoothstep(0.3, 0.75, b) * 0.55 * (0.35 + uv.y));
    color += duo(a) * pow(a, 3.0) * 0.3;
  } else {
    float fold = pow(1.0 - abs(sin(b * 9.0 + p.y * 2.0 - t * 4.0)), 4.0);
    color += duo(a * 1.8 - 0.4) * fold * smoothstep(0.25, 0.7, a) * 0.9;
    color += uAccent * smoothstep(0.35, 0.8, b) * 0.16;
  }
  fragColor = vec4(color, 1.0);
}
`;

// Slanted light slats over a moving gradient, or stacked gradient waves.
const BLINDS = `${HEADER}
void main() {
  int look = int(uVariant);
  vec2 uv = gl_FragCoord.xy / uResolution;
  float aspect = uResolution.x / uResolution.y;
  float t = uTime * 0.18;
  vec3 color = uBase;
  if (look == 0) {
    vec2 p = rot(0.32) * vec2(uv.x * aspect, uv.y);
    float slat = fract(p.x * 9.0);
    float centre = 0.5 + 0.3 * sin(t + p.x * 1.3) + (uPointer.x - 0.5) * 0.4;
    float glow = exp(-pow((uv.x - centre) * 2.2, 2.0));
    color += duo(uv.y + 0.2 * sin(t * 0.7)) * glow * smoothstep(0.0, 0.9, slat) * 0.62;
    color += uSecondary * stroke(slat - 0.02, 0.012) * glow * 0.3;
  } else {
    for (int i = 0; i < 5; i++) {
      float n = float(i);
      float edge = 0.78 - n * 0.17 + 0.07 * sin(uv.x * aspect * (2.0 + n * 0.4) + t * (1.0 + n * 0.2) + n * 1.9)
        + 0.06 * exp(-pow((uv.x - uPointer.x) * 4.0, 2.0)) * (uPointer.y - 0.5);
      float below = smoothstep(0.003, -0.003, uv.y - edge);
      color = mix(color, mix(uBase, duo(n / 4.0), 0.16 + 0.1 * n) + duo(n / 4.0) * exp((uv.y - edge) * 14.0) * 0.22, below);
    }
  }
  fragColor = vec4(color, 1.0);
}
`;

// Slow interfering waves of colour.
const PLASMA = `${HEADER}
void main() {
  vec2 p = centred() * 3.0;
  vec2 m = mouse() * 3.0;
  float t = uTime * 0.3;
  float v = sin(p.x * 1.3 + t) + sin(p.y * 1.7 - t * 0.8) + sin((p.x + p.y) * 0.9 + t * 0.6)
    + sin(length(p - m) * 2.4 - t * 1.4);
  float wave = 0.5 + 0.5 * sin(v * 1.6);
  vec3 color = mix(uBase, duo(0.5 + 0.5 * sin(v + t * 0.3)), wave * wave * 0.6);
  fragColor = vec4(color, 1.0);
}
`;

export const GRADIENT_SCENES: readonly Scene[] = [
  { id: "mesh", label: "Farbfelder", colors: ["#0d0a1c", "#ff5c8a", "#4d7cff"], fragment: MESH, variants: ["grain", "bends", "iridescent"] },
  { id: "veil", label: "Schleier", colors: ["#07070f", "#8c5cff", "#2fd4c0"], fragment: VEIL, variants: ["clouds", "dark"] },
  { id: "blinds", label: "Lamellen", colors: ["#0a0c18", "#ff8a3d", "#c43cff"], fragment: BLINDS, variants: ["slats", "waves"] },
  { id: "plasma", label: "Plasma", colors: ["#0b0818", "#ff2e9a", "#3d8bff"], fragment: PLASMA },
];
