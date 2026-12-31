import { HEADER } from "../glsl.js";
import type { Scene } from "../scenes.js";

// Screens of characters: a faulty terminal, swapping letters, neon signs or pictures made of signs.
const TERMINAL = `${HEADER}
// Invented pixel letters, mirrored so they read as a script of their own.
float letter(vec2 f, float seed) {
  vec2 g = floor(f * vec2(5.0, 7.0));
  if (g.x < 0.0 || g.x > 4.0 || g.y < 1.0 || g.y > 5.0) return 0.0;
  float x = seed > 0.5 ? min(g.x, 4.0 - g.x) : g.x;
  return step(0.52, hash(vec2(x + seed * 37.0, g.y + seed * 91.0)));
}

// Signs from thin to dense: dot, colon, dash, plus, star, hatch.
float sign_(vec2 f, int level) {
  ivec2 g = ivec2(floor(f * 5.0));
  ivec2 c = g - 2;
  if (level <= 0) return 0.0;
  if (level == 1) return float(c == ivec2(0));
  if (level == 2) return float(c.x == 0 && abs(c.y) == 1);
  if (level == 3) return float(c.y == 0 && abs(c.x) <= 1);
  if (level == 4) return float((c.x == 0 || c.y == 0) && abs(c.x) + abs(c.y) <= 1);
  if (level == 5) return float(abs(c.x) == abs(c.y) && abs(c.x) <= 1);
  return float(g.x == 1 || g.x == 3 || g.y == 1 || g.y == 3);
}

void main() {
  int look = int(uVariant);
  float aspect = uResolution.x / uResolution.y;
  vec2 p = gl_FragCoord.xy / uResolution.y;
  vec2 m = uPointer * vec2(aspect, 1.0);
  float near = exp(-dot(p - m, p - m) * 12.0);
  float rows = look == 2 ? 8.0 : look == 3 ? 34.0 : 19.0;
  vec2 q = p * vec2(rows * 1.5, rows);
  if (look == 0) {
    float tear = floor(p.y * 14.0 + floor(uTime * 6.0) * 7.0);
    q.x += step(0.95, hash(vec2(tear, floor(uTime * 6.0)))) * (hash(vec2(tear, 2.0)) - 0.5) * 5.0;
  }
  vec2 cell = floor(q);
  vec2 f = fract(q);
  float swap = floor(uTime * (0.4 + hash(cell) * 2.2) + hash(cell + 3.0) * 9.0);
  float seed = hash(cell + swap * 0.17);
  vec3 color = uBase;
  if (look == 0) {
    float line = floor(q.y + uTime * 1.2);
    float written = step(q.x, hash(vec2(line, 5.0)) * rows * 1.5 * aspect * 0.8 + 4.0) * step(0.2, hash(vec2(floor(q.x / 6.0), line)));
    float ink = letter(fract(vec2(q.x, q.y + uTime * 1.2)), hash(vec2(cell.x, line))) * written;
    float flicker = 0.82 + 0.18 * step(0.12, hash(vec2(floor(uTime * 9.0), line)));
    color += uAccent * ink * (0.45 + near * 0.55) * flicker;
    color *= 0.8 + 0.2 * step(0.5, fract(gl_FragCoord.y / 3.0));
  } else if (look == 1) {
    float ink = letter(f, seed) * step(0.3, hash(cell + 7.0));
    float hot = step(0.93, hash(cell + swap));
    color += duo(hash(cell + 1.0)) * ink * (0.2 + hot * 0.55 + near * 0.6);
  } else if (look == 2) {
    float lit = step(0.8, hash(cell + 11.0));
    float flicker = 0.75 + 0.25 * sin(uTime * 2.0 + seed * 20.0) - 0.6 * step(0.985, hash(cell + floor(uTime * 8.0)));
    vec2 g = (f - 0.5) * vec2(1.0, 1.4) + 0.5;
    float ink = letter(g, hash(cell));
    float halo = exp(-dot(f - 0.5, f - 0.5) * 7.0);
    color += duo(hash(cell + 1.0)) * lit * flicker * (ink * 0.75 + halo * 0.18);
    color += uSecondary * ink * (1.0 - lit) * (0.07 + near * 0.3);
  } else {
    vec2 at = (cell + 0.5) / vec2(rows * 1.5, rows);
    float height = fbm(at * 2.4 + vec2(uTime * 0.05, -uTime * 0.03)) + exp(-dot(at - m, at - m) * 16.0) * 0.3;
    int level = int(clamp((height - 0.28) * 13.0, 0.0, 6.0));
    color += duo(height * 2.0 - 0.6) * sign_(f, level) * (0.2 + 0.09 * float(level));
  }
  fragColor = vec4(color, 1.0);
}
`;

// Ordered dithering of a slow cloud, or big square pixels that sparkle and ripple.
const DITHER = `${HEADER}
float bayer(vec2 a) {
  a = floor(a);
  return fract(a.x / 2.0 + a.y * a.y * 0.75);
}

float threshold(vec2 a) {
  return bayer(a * 0.25) * 0.0625 + bayer(a * 0.5) * 0.25 + bayer(a);
}

// The ring running out from one press.
float wave(vec3 click, vec2 p, float aspect) {
  float d = length(p - click.xy * vec2(aspect, 1.0));
  return exp(-pow((d - click.z * 0.8) * 14.0, 2.0)) * exp(-click.z * 1.4) * 1.2;
}

void main() {
  int look = int(uVariant);
  float aspect = uResolution.x / uResolution.y;
  float size = max(2.0, floor(uResolution.y / (look == 0 ? 180.0 : 70.0)));
  vec2 cell = floor(gl_FragCoord.xy / size);
  vec2 p = cell * size / uResolution.y;
  vec2 m = uPointer * vec2(aspect, 1.0);
  float d = length(p - m);
  float t = uTime * 0.07;
  float value = fbm(p * 2.0 + vec2(t, -t * 0.7) + fbm(p * 1.4 - t) * 1.4);
  vec3 color = uBase;
  if (look == 0) {
    value = smoothstep(0.3, 0.85, value + 0.18 * exp(-d * d * 14.0));
    color = mix(color, duo(p.y + value * 0.5 - 0.3), step(threshold(cell), value) * 0.55);
  } else {
    value = smoothstep(0.35, 0.8, value) + 0.6 * exp(-pow((d - fract(uTime * 0.35) * 1.4) * 14.0, 2.0)) * exp(-d * 2.0)
      + wave(uClick0, p, aspect) + wave(uClick1, p, aspect) + wave(uClick2, p, aspect) + wave(uClick3, p, aspect);
    float on = step(threshold(cell), value);
    float twinkle = 0.6 + 0.4 * sin(uTime * 2.0 + hash(cell) * 30.0);
    vec2 f = fract(gl_FragCoord.xy / size);
    float pixel = step(0.12, f.x) * step(0.12, f.y);
    color += duo(hash(cell + 2.0)) * on * pixel * twinkle * 0.5;
  }
  fragColor = vec4(color, 1.0);
}
`;

// A bulging old screen: test bars of light, scanlines and a rolling band.
const CRT = `${HEADER}
void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec2 c = uv - 0.5 - (uPointer - 0.5) * 0.04;
  vec2 q = 0.5 + c * (1.0 + dot(c, c) * 0.35);
  float inside = step(0.0, q.x) * step(q.x, 1.0) * step(0.0, q.y) * step(q.y, 1.0);
  float t = uTime * 0.2;
  vec3 color = vec3(0.0);
  for (int i = 0; i < 3; i++) {
    float shift = (float(i) - 1.0) * 0.006 * (1.0 + dot(c, c) * 6.0);
    float v = fbm(vec2((q.x + shift) * 3.0 + t, q.y * 5.0 - t * 2.0));
    float wave = smoothstep(0.015, 0.0, abs(q.y - 0.5 - 0.22 * sin((q.x + shift) * 9.0 + t * 6.0) * v) - 0.002);
    vec3 lit = duo(q.x) * (smoothstep(0.28, 0.75, v) * 0.7 + wave * 0.9);
    if (i == 0) color.r = lit.r;
    else if (i == 1) color.g = lit.g;
    else color.b = lit.b;
  }
  float scan = 0.72 + 0.28 * sin(q.y * uResolution.y * 2.0);
  float roll = exp(-pow(fract(q.y + uTime * 0.09) - 0.5, 2.0) * 90.0) * 0.07;
  float vignette = smoothstep(0.75, 0.3, length(c));
  color = (color * scan + uAccent * roll + (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.05) * vignette;
  fragColor = vec4(uBase + color * inside, 1.0);
}
`;

// A night drive: light trails of the oncoming and leaving lanes running to the horizon.
const HYPERSPEED = `${HEADER}
void main() {
  vec2 p = centred();
  float bend = mouse().x * 0.6 + 0.18 * sin(uTime * 0.18);
  float horizon = 0.06;
  float below = horizon - p.y;
  vec3 color = uBase + duo(0.5) * exp(-abs(below) * 14.0) * 0.22;
  if (below > 0.0) {
    float depth = 0.22 / (below + 0.004);
    float x = p.x * depth - bend * depth * depth * 0.06;
    float fade = smoothstep(0.0, 0.12, below);
    for (int i = 0; i < 8; i++) {
      float n = float(i);
      float side = i < 4 ? -1.0 : 1.0;
      float lane = side * (0.16 + 0.13 * mod(n, 4.0));
      float run = fract(depth * 0.11 + uTravel * (side < 0.0 ? 0.55 : -0.3) * (0.7 + hash(vec2(n, 1.0))) + hash(vec2(n, 2.0)));
      float head = side < 0.0 ? 1.0 - run : run;
      float trail = pow(head, 5.0 - uPress * 3.5) * smoothstep(1.0, 0.9, head);
      float d = abs(x - lane) / depth;
      color += (side < 0.0 ? uAccent : uSecondary) * trail * (0.0065 / (d + 0.0032)) * fade * (1.0 + uPress * 0.6);
    }
    float edge = min(abs(x - 0.66), abs(x + 0.66));
    color += duo(0.7) * stroke(edge / depth, 0.0016) * fade * 0.45;
    color += vec3(1.0) * stroke(x / depth, 0.0018) * step(0.5, fract(depth * 0.9 + uTravel * 2.2)) * fade * 0.2;
  } else {
    vec2 cell = floor(p * 60.0);
    color += vec3(step(0.985, hash(cell))) * smoothstep(0.3, 0.1, length(fract(p * 60.0) - 0.5)) * 0.4;
  }
  fragColor = vec4(color, 1.0);
}
`;

// Thick paint stirred into a slow swirl with hard pixel edges.
const SWIRL = `${HEADER}
void main() {
  float size = max(1.0, floor(uResolution.y / 220.0));
  vec2 p = (floor(gl_FragCoord.xy / size) * size - 0.5 * uResolution) / uResolution.y - mouse() * 0.2;
  float r = length(p);
  float t = uTime * 0.14;
  vec2 q = rot(r * 6.0 - t * 1.5) * p * 3.0;
  for (int i = 1; i <= 4; i++) {
    float n = float(i);
    q += 0.6 / n * vec2(sin(q.y * n * 1.3 + t * 2.0), cos(q.x * n * 1.1 - t * 1.6));
  }
  float v = 0.5 + 0.5 * sin(q.x * 1.4 + q.y);
  vec3 color = mix(uBase, uAccent * 0.62, smoothstep(0.34, 0.4, v));
  color = mix(color, uSecondary * 0.62, smoothstep(0.66, 0.72, v));
  color += vec3(1.0) * stroke(v - 0.9, 0.012) * 0.2;
  fragColor = vec4(color, 1.0);
}
`;

// Hot air over the ground: a low glow whose bands shimmer and rise.
const HEAT = `${HEADER}
void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  float aspect = uResolution.x / uResolution.y;
  float t = uTime * 0.5;
  float near = exp(-pow((uv.x - uPointer.x) * 3.0, 2.0));
  float rise = fbm(vec2(uv.x * aspect * 5.0, uv.y * 7.0 - t)) - 0.5;
  vec2 q = uv + vec2(rise * 0.09, rise * 0.05) * (1.0 - uv.y) * (1.0 + near);
  float glow = exp(-q.y * 2.6);
  float bands = 0.5 + 0.5 * sin(q.y * 70.0 - t * 2.0 + fbm(vec2(q.x * 4.0, t * 0.3)) * 7.0);
  vec3 color = uBase + mix(uAccent, uSecondary, smoothstep(0.0, 0.55, q.y)) * glow * (0.42 + 0.3 * bands * bands);
  color += uSecondary * near * exp(-q.y * 6.0) * 0.14;
  fragColor = vec4(color, 1.0);
}
`;

export const RETRO_SCENES: readonly Scene[] = [
  { id: "terminal", label: "Terminal", colors: ["#050b08", "#39ff88", "#36c9f9"], fragment: TERMINAL, variants: ["faulty", "glitch", "neon", "ascii"] },
  { id: "dither", label: "Dithering", colors: ["#0d0a17", "#ff4f8b", "#7a5cff"], fragment: DITHER, variants: ["ordered", "blast"] },
  { id: "crt", label: "Röhre", colors: ["#05070a", "#4dffd2", "#ff5ec4"], fragment: CRT },
  { id: "hyperspeed", label: "Nachtfahrt", colors: ["#07060f", "#ff3d7f", "#35d6ff"], fragment: HYPERSPEED },
  { id: "swirl", label: "Farbstrudel", colors: ["#16131f", "#e0455a", "#2f7de0"], fragment: SWIRL },
  { id: "heat", label: "Hitzeflimmern", colors: ["#0f0709", "#ff4a1c", "#c21f6b"], fragment: HEAT },
];
