import { HEADER } from "../glsl.js";
import type { Scene } from "../scenes.js";

// Families of lines: layered waves, a plasma wave, sliced waves or floating bundles.
const WAVES = `${HEADER}
void main() {
  int look = int(uVariant);
  float aspect = uResolution.x / uResolution.y;
  vec2 p = centred();
  vec2 m = mouse();
  float t = uTime * 0.3;
  float near = exp(-pow((p.x - m.x) * 3.0, 2.0));
  vec3 color = uBase;
  if (look == 1) {
    for (int i = 0; i < 3; i++) {
      float n = float(i);
      float y = 0.16 * sin(p.x * (3.0 + n) + t * (2.0 + n * 0.5) + n * 2.0) * sin(p.x * 1.3 - t + n)
        + (fbm(vec2(p.x * 4.0 - t * 3.0, n * 3.0)) - 0.5) * 0.16 + near * (m.y - 0.0) * 0.3;
      float d = abs(p.y - y);
      color += duo(n / 2.0) * (0.006 / (d + 0.006) + 0.1 * exp(-d * 9.0)) * 0.6;
    }
  } else if (look == 2) {
    float slice = floor((p.x + aspect * 0.5) * 18.0);
    float shift = 0.13 * sin(slice * 0.45 + t * 2.0) + near * (m.y - p.y) * 0.2;
    float level = (p.y + shift) * 8.0;
    float band = smoothstep(0.1, 0.9, fract(level));
    float gap = step(0.06, fract((p.x + aspect * 0.5) * 18.0));
    color += duo(hash(vec2(floor(level), 2.0))) * band * band * gap * 0.34;
  } else {
    int count = look == 0 ? 14 : 18;
    for (int i = 0; i < 18; i++) {
      if (i >= count) break;
      float n = float(i);
      float k = n / float(count - 1);
      float y;
      if (look == 0) {
        y = (k - 0.5) * 0.9 + 0.07 * sin(p.x * 3.2 + t * 1.6 + n * 0.45) + 0.045 * sin(p.x * 6.0 - t + n * 0.8);
      } else {
        float group = floor(n / 6.0);
        float inside = mod(n, 6.0);
        y = (group - 1.0) * 0.27 + 0.11 * sin(p.x * (1.8 + group * 0.5) + t * (1.0 + group * 0.3) + inside * 0.22)
          + (inside - 2.5) * 0.016 * sin(p.x * 2.0 + t + group);
      }
      y += near * (m.y - y) * 0.35;
      color += duo(k) * stroke(p.y - y, 0.0013) * (look == 0 ? 0.42 : 0.5);
    }
  }
  fragColor = vec4(color, 1.0);
}
`;

// Repeating wave patterns: scales of rings, or waves of small shapes.
const PATTERNS = `${HEADER}
void main() {
  int look = int(uVariant);
  float aspect = uResolution.x / uResolution.y;
  vec2 p = gl_FragCoord.xy / uResolution.y;
  vec2 m = uPointer * vec2(aspect, 1.0);
  float near = exp(-dot(p - m, p - m) * 10.0);
  float t = uTime * 0.3;
  vec3 color = uBase;
  if (look == 0) {
    vec2 q = p * 9.0;
    q.x += 0.5 * mod(floor(q.y * 2.0), 2.0);
    vec2 f = vec2(fract(q.x) - 0.5, fract(q.y * 2.0) * 0.5);
    float r = length(f);
    float wave = 0.5 + 0.5 * sin(p.x * 3.0 + p.y * 2.0 - t * 3.0);
    float rings = stroke(fract(r * 6.0 - wave - near) - 0.5, 0.1) * step(r, 0.5);
    color += duo(wave) * rings * (0.1 + 0.3 * wave + near * 0.35);
  } else {
    vec2 q = p * 18.0;
    vec2 cell = floor(q);
    float wave = 0.5 + 0.5 * sin(cell.x * 0.32 + cell.y * 0.5 - t * 4.0 + sin(cell.y * 0.21 + t) * 2.0);
    float kind = mod(cell.x + cell.y * 2.0, 3.0);
    vec2 f = rot(wave * 1.57 + near * 2.0) * (fract(q) - 0.5);
    float size = 0.08 + 0.24 * wave + near * 0.08;
    float d = kind < 0.5 ? length(f) - size
      : kind < 1.5 ? max(abs(f.x), abs(f.y)) - size * 0.85
      : max(abs(f.x) * 0.866 + f.y * 0.5, -f.y) - size * 0.6;
    color += duo(wave) * stroke(d, 0.045) * (0.12 + 0.4 * wave + near * 0.3);
  }
  fragColor = vec4(color, 1.0);
}
`;

// Arms of a slowly turning spiral drawn with one line each.
const SPIRAL = `${HEADER}
void main() {
  vec2 p = centred() - mouse() * 0.15;
  float r = length(p) + 0.001;
  float angle = atan(p.y, p.x) / 6.2831853;
  float t = uTime * 0.12;
  float turns = angle * 5.0 + log(r) * 3.2 - t;
  float d = (abs(fract(turns) - 0.5)) * r;
  float other = (abs(fract(angle * 3.0 - log(r) * 2.0 + t * 0.7) - 0.5)) * r;
  float pulse = 0.4 + 0.6 * pow(0.5 + 0.5 * sin(log(r) * 7.0 - uTime * 1.3), 3.0);
  vec3 color = uBase;
  color += duo(r * 1.4) * (1.0 - smoothstep(0.0065, 0.0065 + 1.5 / uResolution.y, d)) * pulse * 0.85;
  color += duo(1.0 - r) * (1.0 - smoothstep(0.0015, 0.0015 + 1.5 / uResolution.y, other)) * 0.3;
  color *= smoothstep(0.015, 0.14, r);
  color += uBase * (1.0 - smoothstep(0.015, 0.14, r));
  color += uAccent * exp(-r * 11.0) * 0.3;
  fragColor = vec4(color, 1.0);
}
`;

// A field of short needles that turn to the pointer like compasses.
const NEEDLES = `${HEADER}
void main() {
  float aspect = uResolution.x / uResolution.y;
  vec2 p = gl_FragCoord.xy / uResolution.y;
  vec2 m = uPointer * vec2(aspect, 1.0);
  vec2 q = p * 17.0;
  vec2 centre = (floor(q) + 0.5) / 17.0;
  vec2 to = m - centre;
  float near = exp(-dot(to, to) * 6.0);
  float idle = fbm(centre * 2.0 + uTime * 0.06) * 9.0;
  vec2 rest = vec2(cos(idle), sin(idle));
  vec2 dir = normalize(mix(rest, to / (length(to) + 0.001), smoothstep(0.02, 0.6, near)) + 0.0001);
  vec2 f = fract(q) - 0.5;
  float along = clamp(dot(f, dir), -0.3, 0.3);
  float d = length(f - dir * along);
  float needle = 1.0 - smoothstep(0.045, 0.045 + fwidth(d) * 1.5, d);
  vec3 color = uBase + duo(near * 1.5) * needle * (0.2 + 0.6 * near) * (0.6 + 0.4 * smoothstep(-0.3, 0.3, along));
  fragColor = vec4(color, 1.0);
}
`;

// Fine threads strung across the box, or a web that sags towards the pointer.
const THREADS = `${HEADER}
void main() {
  int look = int(uVariant);
  float aspect = uResolution.x / uResolution.y;
  vec2 p = centred();
  vec2 m = mouse();
  float t = uTime * 0.25;
  vec3 color = uBase;
  if (look == 0) {
    float span = smoothstep(0.0, 0.5, p.x / aspect + 0.5);
    for (int i = 0; i < 24; i++) {
      float k = float(i) / 23.0;
      float y = (fbm(vec2(p.x * 1.6 - t + k * 0.7, k * 2.0 + t * 0.4)) - 0.47) * 0.85 * span + (k - 0.5) * 0.16 * span
        + exp(-pow((p.x - m.x) * 3.0, 2.0)) * (m.y * 0.45) * (0.4 + k);
      color += duo(k) * stroke(p.y - y, 0.0006) * 0.3;
    }
  } else {
    vec2 away = p - m;
    vec2 q = p - away * exp(-dot(away, away) * 9.0) * 0.35;
    q += 0.012 * vec2(sin(q.y * 9.0 + t * 3.0), sin(q.x * 8.0 - t * 2.0));
    float r = length(q) + 0.001;
    float angle = atan(q.y, q.x) / 6.2831853;
    float spoke = (abs(fract(angle * 16.0) - 0.5)) * r * 6.2831853 / 16.0;
    float side = fract(angle * 16.0) - 0.5;
    float ring = (abs(fract(r * 11.0 - (0.25 - side * side) * 1.3) - 0.5)) / 11.0;
    float thread = max(1.0 - smoothstep(0.0008, 0.0008 + 1.5 / uResolution.y, spoke),
      1.0 - smoothstep(0.0008, 0.0008 + 1.5 / uResolution.y, ring));
    float glint = pow(0.5 + 0.5 * sin(r * 9.0 - uTime * 1.1 + angle * 6.2831853 * 2.0), 8.0);
    color += duo(r * 1.3) * thread * (0.2 + glint * 0.6 + exp(-dot(away, away) * 12.0) * 0.4);
  }
  fragColor = vec4(color, 1.0);
}
`;

export const LINE_SCENES: readonly Scene[] = [
  { id: "waves", label: "Linienwellen", colors: ["#090b17", "#5c9dff", "#ff6ac1"], fragment: WAVES, variants: ["layers", "plasma", "sliced", "floating"] },
  { id: "patterns", label: "Wellenmuster", colors: ["#0c0a14", "#ffb454", "#ff4f8b"], fragment: PATTERNS, variants: ["scales", "shapes"] },
  { id: "spiral", label: "Spirale", colors: ["#08080f", "#a78bfa", "#38e8ff"], fragment: SPIRAL },
  { id: "needles", label: "Kompassnadeln", colors: ["#0a0d12", "#4a6b8a", "#ffd166"], fragment: NEEDLES },
  { id: "threads", label: "Fäden", colors: ["#0a0912", "#e879f9", "#60a5fa"], fragment: THREADS, variants: ["threads", "web"] },
];
