import { HEADER } from "../glsl.js";
import type { Scene } from "../scenes.js";

// Standing beams, or rays falling from the top or in from a corner.
const BEAMS = `${HEADER}
void main() {
  int look = int(uVariant);
  float aspect = uResolution.x / uResolution.y;
  vec2 uv = gl_FragCoord.xy / uResolution;
  float t = uTime * 0.12;
  vec3 color = uBase;
  if (look == 0) {
    vec2 p = rot(0.55) * vec2(uv.x * aspect - 0.5 * aspect, uv.y - 0.5);
    for (int i = 0; i < 16; i++) {
      float n = float(i);
      float x = (hash(vec2(n, 1.0)) - 0.5) * (aspect + 0.6) + 0.12 * sin(t * (1.0 + hash(vec2(n, 2.0))) + n)
        + (uPointer.x - 0.5) * 0.12;
      float width = 0.018 + 0.055 * hash(vec2(n, 3.0));
      float body = exp(-pow((p.x - x) / width, 2.0));
      float flow = 0.45 + 0.55 * noise(vec2(p.y * 2.2 - t * 4.0 * (0.5 + hash(vec2(n, 4.0))), n));
      color += duo(hash(vec2(n, 5.0))) * body * flow * 0.4;
    }
  } else {
    vec2 origin = look == 1 ? vec2(0.5 + (uPointer.x - 0.5) * 0.5, 1.18) : vec2(1.08, 1.05);
    vec2 d = (uv - origin) * vec2(aspect, 1.0);
    float angle = atan(d.x, -d.y);
    float far = length(d);
    float rays = noise(vec2(angle * 9.0 + t, t * 0.7)) * noise(vec2(angle * 23.0 - t * 1.6, 3.0));
    color += duo(noise(vec2(angle * 4.0, t))) * (rays * 1.5 + 0.06) * exp(-far * (look == 1 ? 1.15 : 0.9));
  }
  fragColor = vec4(color, 1.0);
}
`;

// A twisting column of light, or drops of light falling in lanes.
const PILLAR = `${HEADER}
void main() {
  int look = int(uVariant);
  vec2 p = centred();
  float t = uTime * 0.25;
  vec3 color = uBase;
  if (look == 0) {
    float centre = mouse().x * 0.25;
    for (int i = 0; i < 3; i++) {
      float n = float(i);
      float x = p.x - centre - 0.09 * sin(p.y * 4.0 - t * 3.0 + n * 2.1);
      float width = 0.035 + 0.05 * fbm(vec2(p.y * 3.0 - t * 4.0, n * 5.0));
      color += duo(n / 2.0) * width / (abs(x) + 0.03) * 0.2 * exp(-x * x * 9.0);
    }
    color *= 0.75 + 0.25 * fbm(vec2(p.x * 8.0, p.y * 3.0 - t * 5.0));
    color += duo(0.5) * exp(-length(vec2(p.x - centre, (p.y + 0.5) * 3.0)) * 5.0) * 0.35;
  } else {
    for (int i = 0; i < 3; i++) {
      float n = float(i) + 1.0;
      float lanes = 7.0 + n * 6.0;
      float lane = floor(p.x * lanes + n * 3.7);
      float seed = hash(vec2(lane, n));
      float x = fract(p.x * lanes + n * 3.7) - 0.5;
      float y = fract(p.y * 0.55 + t * (0.35 + seed * 0.5) + seed * 9.0);
      float tail = pow(1.0 - y, 5.0) * smoothstep(0.0, 0.02, y);
      color += duo(seed) * tail * exp(-x * x * 60.0) * (0.75 - n * 0.14) * step(0.3, seed);
    }
    color += duo(0.5) * exp(-(p.y + 0.5) * 6.0) * 0.2;
  }
  fragColor = vec4(color, 1.0);
}
`;

// Branching bolts that jump and flicker; the pointer draws the strike towards itself.
const LIGHTNING = `${HEADER}
void main() {
  vec2 p = centred();
  float t = uTime * 0.7;
  vec3 color = uBase;
  for (int i = 0; i < 3; i++) {
    float n = float(i);
    float beat = floor(t + n * 0.41);
    float age = fract(t + n * 0.41);
    float start = (hash(vec2(beat, n)) - 0.5) * 1.3;
    float end = i == 0 ? mouse().x : start + (hash(vec2(beat, n + 5.0)) - 0.5) * 0.5;
    float down = clamp(0.5 - p.y, 0.0, 1.0);
    float jag = (fbm(vec2(p.y * 7.0 + beat * 13.0, n * 9.0 + floor(uTime * 14.0) * 0.07)) - 0.47) * 0.42
      + (noise(vec2(p.y * 38.0 + beat, n * 3.0 + floor(uTime * 14.0))) - 0.5) * 0.028;
    float d = abs(p.x - mix(start, end, down) - jag * sin(down * 3.14159 + 0.15));
    float flash = exp(-age * 2.4) * (0.75 + 0.25 * sin(age * 60.0));
    color += duo(n / 2.0) * (0.009 / (d + 0.004) + 0.2 * exp(-d * 11.0)) * flash;
    color += vec3(1.0) * stroke(d, 0.0016) * flash * 0.7;
    color += duo(n / 2.0) * flash * 0.025;
  }
  color += uSecondary * fbm(p * 3.0 + vec2(uTime * 0.04, 0.0)) * 0.07 * (0.6 + p.y);
  fragColor = vec4(color, 1.0);
}
`;

// A sweeping radar with blips, or a scanner line crossing a faint field.
const RADAR = `${HEADER}
void main() {
  int look = int(uVariant);
  vec2 p = centred();
  vec3 color = uBase;
  if (look == 0) {
    vec2 q = p - mouse() * 0.12;
    float r = length(q);
    float behind = fract((uTime * 0.7 - atan(q.y, q.x)) / 6.2831853);
    float rings = stroke(fract(r * 6.0) - 0.5, 0.012);
    float cross_ = max(stroke(q.x, 0.001), stroke(q.y, 0.001));
    color += uSecondary * max(rings, cross_) * 0.2;
    color += uAccent * pow(1.0 - behind, 5.0) * 0.45 * smoothstep(0.95, 0.2, r);
    vec2 cell = floor(q * 9.0);
    float blip = step(0.93, hash(cell + 3.0)) * smoothstep(0.2, 0.0, length(fract(q * 9.0) - 0.5));
    color += mix(uSecondary, vec3(1.0), 0.35) * blip * pow(1.0 - behind, 3.0) * step(r, 0.8);
  } else {
    float aspect = uResolution.x / uResolution.y;
    float x = (0.5 - 0.5 * cos(uTime * 0.45)) * aspect - 0.5 * aspect;
    x = mix(x, mouse().x, 0.25);
    float d = p.x - x;
    vec2 q = p * 22.0;
    float mark = smoothstep(0.14, 0.08, length(fract(q) - 0.5)) * step(0.45, hash(floor(q)));
    float wide = exp(-d * d * 30.0);
    color += duo(p.y + 0.5) * (mark * (0.07 + wide * 0.75) + wide * 0.07);
    color += mix(uAccent, vec3(1.0), 0.3) * (0.0022 / (abs(d) + 0.003)) * 0.8;
  }
  fragColor = vec4(color, 1.0);
}
`;

// A glass prism splitting a ray into a spectrum, or a burst of coloured rays.
const PRISM = `${HEADER}
void main() {
  int look = int(uVariant);
  vec2 p = centred();
  vec2 m = mouse();
  float t = uTime * 0.15;
  vec3 color = uBase;
  if (look == 0) {
    vec2 q = p * 1.0;
    float side = max(abs(q.x) * 0.866 + q.y * 0.5, -q.y) - 0.13;
    float enter = q.y - (-0.02 + (q.x + 0.07) * 0.28 + m.y * 0.1);
    color += mix(vec3(1.0), uSecondary, 0.3) * stroke(enter, 0.002) * step(q.x, -0.07) * 0.6;
    if (q.x > 0.06) {
      float angle = atan(q.y - 0.015, q.x - 0.06) + 0.18 - m.y * 0.25;
      float band = angle / 0.55 + 0.5;
      vec3 rainbow = 0.55 + 0.45 * cos(6.2831853 * (band * 0.8 + vec3(0.0, 0.33, 0.67)));
      float fan = smoothstep(0.0, 0.18, band) * smoothstep(1.0, 0.82, band);
      color += mix(rainbow, duo(band), 0.35) * fan * (0.3 + 0.2 * noise(vec2(band * 24.0, q.x * 3.0 - t * 6.0)));
    }
    color = mix(color, color * 0.4 + uSecondary * 0.1, smoothstep(0.004, -0.004, side));
    color += mix(uSecondary, vec3(1.0), 0.4) * stroke(side, 0.0025) * 0.7;
  } else {
    vec2 q = p - m * 0.3;
    float r = length(q);
    float angle = atan(q.y, q.x);
    float rays = pow(noise(vec2(cos(angle) * 7.0 + t * 2.0, sin(angle) * 7.0 - t)), 3.0)
      + 0.6 * pow(noise(vec2(cos(angle) * 17.0 - t * 3.0, sin(angle) * 17.0)), 5.0);
    vec3 spread = 0.5 + 0.5 * cos(angle * 2.0 + t * 3.0 + vec3(0.0, 2.1, 4.2));
    color += mix(duo(0.5 + 0.5 * sin(angle * 3.0 + t)), spread, 0.4) * rays * exp(-r * 1.7) * 1.25;
    color += mix(uAccent, vec3(1.0), 0.4) * 0.012 / (r + 0.03);
  }
  fragColor = vec4(color, 1.0);
}
`;

export const LIGHT_SCENES: readonly Scene[] = [
  { id: "beams", label: "Lichtbalken", colors: ["#06070e", "#5ad1ff", "#a26bff"], fragment: BEAMS, variants: ["beams", "rays", "side"] },
  { id: "pillar", label: "Lichtsäule", colors: ["#08060f", "#b14bff", "#36f9f6"], fragment: PILLAR, variants: ["column", "fall"] },
  { id: "lightning", label: "Gewitter", colors: ["#070914", "#9db4ff", "#c77dff"], fragment: LIGHTNING },
  { id: "radar", label: "Radar", colors: ["#04110d", "#2dff9a", "#2fb8a0"], fragment: RADAR, variants: ["sweep", "scanner"] },
  { id: "prism", label: "Prisma", colors: ["#08080f", "#ff6ad5", "#6ae3ff"], fragment: PRISM, variants: ["prism", "burst"] },
];
