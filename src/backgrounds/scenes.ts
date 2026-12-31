/** Original fragment shaders. Every scene gets the same uniforms and three colours. */

import { HEADER } from "./glsl.js";
import { FLUID_SCENES } from "./scenes/fluid.js";
import { GRADIENT_SCENES } from "./scenes/gradients.js";
import { GRID_SCENES } from "./scenes/grids.js";
import { LIGHT_SCENES } from "./scenes/light.js";
import { LINE_SCENES } from "./scenes/lines.js";
import { RETRO_SCENES } from "./scenes/retro.js";
import { SPACE_SCENES } from "./scenes/space.js";

export type SceneId =
  | "horizon"
  | "aurora"
  | "starfield"
  | "contour"
  | "silk"
  | "shards"
  | "fibres"
  | "rain"
  | "tunnel"
  | "lava"
  | "circuit"
  | "crystal"
  | "deepsea"
  | "galaxy"
  | "ripples"
  | "mesh"
  | "veil"
  | "blinds"
  | "plasma"
  | "dots"
  | "grid"
  | "tiles"
  | "beams"
  | "pillar"
  | "lightning"
  | "radar"
  | "prism"
  | "particles"
  | "orb"
  | "bubbles"
  | "terminal"
  | "dither"
  | "crt"
  | "hyperspeed"
  | "swirl"
  | "heat"
  | "metal"
  | "ferro"
  | "ink"
  | "waves"
  | "patterns"
  | "spiral"
  | "needles"
  | "threads";

/** Ground, accent and second accent as `#rrggbb`. */
export type SceneColors = readonly [base: string, accent: string, secondary: string];

export type Scene = {
  readonly id: SceneId;
  readonly label: string;
  readonly colors: SceneColors;
  readonly fragment: string;
  /** Looks of the same shader, the first one is the default. */
  readonly variants?: readonly string[];
};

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

// Neon rain over a street that mirrors it; the pointer parts the rain like an umbrella.
const RAIN = `${HEADER}
void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  float aspect = uResolution.x / uResolution.y;
  float street = 0.26;
  bool wet = uv.y < street;
  vec2 q = vec2(uv.x * aspect, uv.y);
  if (wet) {
    q.y = 2.0 * street - uv.y;
    q.x += sin(uv.y * 130.0 - uTime * 3.0) * 0.008 * (street - uv.y) / street;
  }
  vec3 color = mix(uBase, mix(uAccent, uSecondary, uv.x), 0.16 * exp(-abs(q.y - street) * 6.0));
  vec2 away = q - uPointer * vec2(aspect, 1.0);
  q.x -= sign(away.x) * exp(-dot(away, away) * 16.0) * 0.07;

  for (int i = 0; i < 3; i++) {
    float layer = float(i) + 1.0;
    float column = floor(q.x * (14.0 + layer * 9.0) + layer * 0.37);
    float seed = hash(vec2(column, layer));
    float across = fract(q.x * (14.0 + layer * 9.0) + layer * 0.37) - 0.5;
    float fall = fract(q.y * (0.7 + seed * 0.5) + uTime * (0.25 + seed * 0.3) + seed * 7.0);
    float drop = smoothstep(0.55, 0.0, fall) * smoothstep(0.0, 0.015, fall);
    float thin = smoothstep(0.11, 0.0, abs(across));
    color += mix(uAccent, uSecondary, step(0.5, hash(vec2(column, 9.0)))) * drop * thin * (0.85 - layer * 0.17);
  }
  if (wet) color = mix(uBase, color, 0.6);
  color += mix(uAccent, uSecondary, uv.x) * smoothstep(0.004, 0.0, abs(uv.y - street)) * 0.5;
  fragColor = vec4(color, 1.0);
}
`;

// A flight through a ringed tunnel of light streaks; the pointer steers its far end.
const TUNNEL = `${HEADER}
void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  vec2 q = p - (uPointer - 0.5) * 0.35;
  float radius = length(q) + 0.001;
  float angle = atan(q.y, q.x) / 6.2831853 + 0.5;
  float depth = 0.25 / radius + uTime * 0.6;
  float spoke = floor(angle * 64.0);
  float seed = hash(vec2(spoke, 3.0));
  float run = fract(depth * (0.3 + seed * 0.35) + seed * 9.0);
  float streak = pow(run, 6.0) * step(0.45, seed) * smoothstep(0.5, 0.1, abs(fract(angle * 64.0) - 0.5));
  float ring = pow(0.5 + 0.5 * cos(depth * 6.2831853 * 0.8), 14.0);
  float dim = smoothstep(0.02, 0.35, radius);
  vec3 color = uBase + uAccent * ring * dim * 0.28;
  color += mix(uSecondary, vec3(1.0), 0.2) * streak * dim * 0.9;
  color += mix(uAccent, uSecondary, 0.5) * exp(-radius * 9.0) * 0.55;
  fragColor = vec4(color, 1.0);
}
`;

// Liquid blobs that melt into each other; one of them follows the pointer.
const LAVA = `${HEADER}
void main() {
  float aspect = uResolution.x / uResolution.y;
  vec2 p = gl_FragCoord.xy / uResolution.y;
  vec2 pointer = uPointer * vec2(aspect, 1.0);
  float time = uTime * 0.14;
  float field = 0.035 / (dot(p - pointer, p - pointer) + 0.012);
  float tint = 0.0;

  for (int i = 0; i < 7; i++) {
    float n = float(i);
    vec2 centre = vec2(aspect * (0.5 + 0.46 * sin(time * (0.4 + n * 0.09) + n * 2.4)),
                       0.5 + 0.55 * sin(time * (0.7 + n * 0.06) + n * 4.1));
    float size = 0.012 + 0.012 * hash(vec2(n, 2.0));
    float blob = size / (dot(p - centre, p - centre) + 0.006);
    field += blob;
    tint += blob * step(0.5, fract(n * 0.5));
  }
  float body = smoothstep(0.85, 1.05, field);
  float rim = smoothstep(0.25, 0.0, abs(field - 0.95));
  vec3 tone = mix(uAccent, uSecondary, clamp(tint / field, 0.0, 1.0));
  vec3 color = uBase + tone * min(field, 1.0) * 0.12;
  color = mix(color, tone * (0.45 + 0.25 * smoothstep(1.0, 3.5, field)), body);
  color += mix(tone, vec3(1.0), 0.35) * rim * 0.35;
  fragColor = vec4(color, 1.0);
}
`;

// Conductor tracks on a grid with pulses running along them; the pointer powers its surroundings.
const CIRCUIT = `${HEADER}
void main() {
  float aspect = uResolution.x / uResolution.y;
  vec2 p = gl_FragCoord.xy / uResolution.y;
  vec2 q = p * 12.0;
  vec2 cell = floor(q);
  vec2 f = fract(q) - 0.5;
  float near = exp(-dot(p - uPointer * vec2(aspect, 1.0), p - uPointer * vec2(aspect, 1.0)) * 12.0);
  float across = step(0.42, hash(vec2(cell.y, floor((q.x + hash(vec2(cell.y, 1.0)) * 9.0) / 5.0))));
  float upward = step(0.66, hash(vec2(cell.x + 31.0, floor((q.y + hash(vec2(cell.x, 2.0)) * 9.0) / 4.0))));
  float lineX = smoothstep(0.07, 0.02, abs(f.y)) * across;
  float lineY = smoothstep(0.07, 0.02, abs(f.x)) * upward;
  float pad = smoothstep(0.05, 0.0, abs(length(f) - 0.17)) * step(0.82, hash(cell + 5.0));
  float runX = pow(fract(q.x * 0.11 - uTime * (0.25 + hash(vec2(cell.y, 4.0)) * 0.3) + hash(vec2(cell.y, 6.0))), 18.0);
  float runY = pow(fract(q.y * 0.11 - uTime * (0.2 + hash(vec2(cell.x, 7.0)) * 0.3) + hash(vec2(cell.x, 8.0))), 18.0);
  vec3 color = uBase + uSecondary * max(max(lineX, lineY), pad) * (0.14 + near * 0.4);
  color += mix(uAccent, vec3(1.0), 0.2) * (lineX * runX + lineY * runY) * (0.95 + near);
  color += uAccent * near * 0.07;
  fragColor = vec4(color, 1.0);
}
`;

// Slowly breathing crystal cells lit along their edges; the pointer lights the facets it passes.
const CRYSTAL = `${HEADER}
void main() {
  float aspect = uResolution.x / uResolution.y;
  vec2 p = gl_FragCoord.xy / uResolution.y * 4.0;
  vec2 cell = floor(p);
  vec2 f = fract(p);
  float first = 8.0;
  float second = 8.0;
  float chosen = 0.0;

  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 n = vec2(float(x), float(y));
      vec2 id = cell + n;
      vec2 seed = vec2(hash(id + 3.0), hash(id + 11.0));
      vec2 site = n + 0.5 + 0.28 * sin(uTime * 0.22 + seed * 6.2831853) - f;
      float d = dot(site, site);
      if (d < first) {
        second = first;
        first = d;
        chosen = hash(id + 7.0);
      } else {
        second = min(second, d);
      }
    }
  }
  float edge = sqrt(second) - sqrt(first);
  vec2 away = p / 4.0 - uPointer * vec2(aspect, 1.0);
  float near = exp(-dot(away, away) * 9.0);
  vec3 tone = mix(uAccent, uSecondary, chosen);
  vec3 color = mix(uBase, tone, (0.04 + 0.14 * chosen) * (1.0 - sqrt(first) * 0.6) + near * 0.22);
  color += tone * smoothstep(0.07, 0.0, edge) * (0.3 + near * 0.6);
  fragColor = vec4(color, 1.0);
}
`;

// Under water: shafts of light from above, a net of caustics and rising bubbles.
const DEEPSEA = `${HEADER}
void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  float aspect = uResolution.x / uResolution.y;
  vec2 p = vec2(uv.x * aspect, uv.y);
  float time = uTime * 0.35;
  vec3 color = mix(uBase, mix(uBase, uAccent, 0.35), uv.y * uv.y);

  vec2 q = p * 5.0;
  for (int i = 1; i < 4; i++) {
    float n = float(i);
    q += vec2(sin(q.y * 1.3 + time + n), cos(q.x * 1.1 - time * 0.8 + n * 2.0)) * 0.55;
  }
  float net = pow(1.0 - abs(sin(q.x) * sin(q.y)), 7.0);
  color += uSecondary * net * (0.05 + 0.2 * uv.y);
  float lean = (uv.x - uPointer.x) * aspect + (1.0 - uv.y) * (uPointer.x - 0.5) * 0.8;
  float shaft = noise(vec2(lean * 7.0 + time * 0.3, time * 0.2)) * exp(-lean * lean * 3.0);
  color += mix(uSecondary, vec3(1.0), 0.3) * shaft * uv.y * 0.3;

  vec2 b = p * 9.0 - vec2(0.0, uTime * 0.5);
  vec2 cell = floor(b);
  float seed = hash(cell);
  vec2 offset = fract(b) - 0.5 - vec2(sin(uTime + seed * 30.0) * 0.18, (hash(cell + 4.0) - 0.5) * 0.5);
  float bubble = smoothstep(0.025, 0.0, abs(length(offset) - 0.05 - seed * 0.05)) * step(0.86, seed);
  color += uSecondary * bubble * 0.6;
  fragColor = vec4(color, 1.0);
}
`;

// A turning spiral galaxy seen at a slant; the pointer tilts it.
const GALAXY = `${HEADER}
void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  vec2 tilt = uPointer - 0.5;
  p -= tilt * 0.08;
  p = mat2(0.94, 0.34, -0.34, 0.94) * p;
  p.y *= 1.7 + tilt.y * 0.6;
  float radius = length(p) + 0.001;
  float angle = atan(p.y, p.x);
  float spin = angle * 2.0 + log(radius) * 7.0 - uTime * 0.35;
  float arm = pow(0.5 + 0.5 * cos(spin), 2.0);
  float turn = angle - uTime * 0.06 + log(radius) * 1.2;
  float dust = fbm(vec2(cos(turn), sin(turn)) * radius * 9.0);
  float disc = exp(-radius * 3.2);
  vec3 tone = mix(uAccent, uSecondary, smoothstep(0.08, 0.6, radius));
  vec3 color = uBase + tone * arm * disc * (0.35 + dust) * 1.1;
  color += mix(uAccent, vec3(1.0), 0.45) * exp(-radius * 14.0) * 0.8;

  vec2 q = vec2(cos(turn), sin(turn)) * radius * 34.0;
  float seed = hash(floor(q));
  float star = step(0.9, seed) * smoothstep(0.22, 0.0, length(fract(q) - 0.5));
  color += mix(vec3(1.0), tone, 0.4) * star * (0.2 + arm) * exp(-radius * 1.6);
  color += vec3(step(0.996, hash(floor(gl_FragCoord.xy / 2.0)))) * 0.25;
  fragColor = vec4(color, 1.0);
}
`;

// Rings from a few drips interfering on dark water; the pointer drips too.
const RIPPLES = `${HEADER}
void main() {
  float aspect = uResolution.x / uResolution.y;
  vec2 p = gl_FragCoord.xy / uResolution.y;
  float sum = 0.0;
  for (int i = 0; i < 4; i++) {
    float n = float(i);
    vec2 source = vec2(aspect * (0.5 + 0.42 * sin(n * 2.1 + uTime * 0.05)), 0.5 + 0.38 * cos(n * 3.7 + uTime * 0.04));
    if (i == 0) source = uPointer * vec2(aspect, 1.0);
    float d = length(p - source);
    sum += sin(d * 48.0 - uTime * 2.2 + n) * exp(-d * 2.6);
  }
  float crest = smoothstep(0.1, 0.8, sum);
  float trough = smoothstep(0.1, 0.8, -sum);
  vec3 color = uBase + mix(uAccent, uSecondary, p.x / aspect) * crest * 0.55;
  color += uSecondary * trough * 0.12;
  color += vec3(1.0) * smoothstep(0.85, 1.4, sum) * 0.25;
  fragColor = vec4(color, 1.0);
}
`;

export const SCENES: readonly Scene[] = [
  {
    id: "horizon",
    label: "Horizont",
    colors: ["#1d1a2b", "#ff2e9a", "#36f9f6"],
    fragment: HORIZON,
  },
  {
    id: "aurora",
    label: "Polarlicht",
    colors: ["#07121c", "#1fe0a0", "#7450c6"],
    fragment: AURORA,
  },
  {
    id: "starfield",
    label: "Sternenfeld",
    colors: ["#090a14", "#b69cff", "#36f9f6"],
    fragment: STARFIELD,
  },
  {
    id: "contour",
    label: "Höhenlinien",
    colors: ["#0d1610", "#cff367", "#2fb8a0"],
    fragment: CONTOUR,
  },
  { id: "silk", label: "Seide", colors: ["#14081a", "#ff4d6d", "#5a3fd6"], fragment: SILK },
  {
    id: "shards",
    label: "Glassplitter",
    colors: ["#0d0b1a", "#ff7edb", "#36f9f6"],
    fragment: SHARDS,
  },
  {
    id: "fibres",
    label: "Geisterfasern",
    colors: ["#0b0a18", "#3437a0", "#8c5cff"],
    fragment: FIBRES,
  },
  { id: "rain", label: "Neonregen", colors: ["#0b0a18", "#ff2e9a", "#36f9f6"], fragment: RAIN },
  { id: "tunnel", label: "Hyperraum", colors: ["#06070f", "#8c5cff", "#36f9f6"], fragment: TUNNEL },
  { id: "lava", label: "Lava", colors: ["#14080c", "#ff5a1f", "#ff2e88"], fragment: LAVA },
  {
    id: "circuit",
    label: "Schaltkreis",
    colors: ["#061210", "#39ff88", "#2fb8a0"],
    fragment: CIRCUIT,
  },
  {
    id: "crystal",
    label: "Kristall",
    colors: ["#0c1020", "#b69cff", "#7cf8e0"],
    fragment: CRYSTAL,
  },
  { id: "deepsea", label: "Tiefsee", colors: ["#031018", "#0a7ea4", "#5ce1ff"], fragment: DEEPSEA },
  { id: "galaxy", label: "Galaxie", colors: ["#08060f", "#ff7edb", "#6c8cff"], fragment: GALAXY },
  { id: "ripples", label: "Wellen", colors: ["#081418", "#00e5ff", "#6bb4ff"], fragment: RIPPLES },
  ...GRADIENT_SCENES,
  ...GRID_SCENES,
  ...LIGHT_SCENES,
  ...SPACE_SCENES,
  ...RETRO_SCENES,
  ...FLUID_SCENES,
  ...LINE_SCENES,
];

export function sceneOf(id: SceneId): Scene {
  return SCENES.find((scene) => scene.id === id) as Scene;
}

/** The same scene for a whole local calendar day, the next one the day after. */
export function sceneOfDay(date: Date): Scene {
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
  return SCENES[day % SCENES.length] as Scene;
}
