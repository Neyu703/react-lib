import { HEADER } from "../glsl.js";
import type { Scene } from "../scenes.js";

// Liquid metal: chrome with hard highlights, or molten with glowing cracks.
const METAL = `${HEADER}
float surface(vec2 p, float t) {
  vec2 q = p + vec2(fbm(p + t), fbm(p - t + 3.0)) * 1.3;
  float ripple = exp(-dot(p - mouse() * 1.8, p - mouse() * 1.8) * 5.0);
  return sin(q.x * 2.2 + sin(q.y * 1.8 + t * 2.0)) * 0.5 + fbm(q * 1.2) + ripple * 0.35;
}

void main() {
  int look = int(uVariant);
  vec2 p = centred() * 1.25;
  float t = uTime * 0.09;
  float h = surface(p, t);
  vec2 slope = vec2(surface(p + vec2(0.01, 0.0), t) - h, surface(p + vec2(0.0, 0.01), t) - h) / 0.01;
  vec3 normal = normalize(vec3(-slope * 0.45, 1.0));
  float sky = 0.5 + 0.5 * sin(normal.y * 7.0 + normal.x * 3.0 + h * 2.0);
  float shine = pow(max(0.0, dot(normal, normalize(vec3(-0.45, 0.6, 0.65)))), 18.0);
  vec3 color;
  if (look == 0) {
    color = mix(uBase, duo(normal.x + 0.5), pow(sky, 2.0) * 0.6);
    color += vec3(1.0) * (shine * 0.5 + pow(sky, 14.0) * 0.28);
  } else {
    float crack = pow(1.0 - abs(sin(h * 5.0)), 6.0);
    color = uBase + duo(h - 0.4) * crack * 0.75 + uAccent * smoothstep(0.7, 1.5, h) * 0.3;
    color += mix(uSecondary, vec3(1.0), 0.5) * shine * 0.25;
  }
  fragColor = vec4(color, 1.0);
}
`;

// Magnetic liquid: a black pool that grows spikes towards the pointer.
const FERRO = `${HEADER}
void main() {
  vec2 p = centred();
  vec2 m = mouse();
  float t = uTime * 0.3;
  vec2 q = p - m * 0.35;
  float angle = atan(q.y, q.x);
  float toward = atan(m.y - q.y, m.x - q.x);
  float spikes = pow(abs(sin(angle * 11.0 + sin(t) * 1.5)), 5.0) * (0.06 + 0.05 * fbm(vec2(cos(angle), sin(angle)) * 3.0 + t));
  float reach = 0.08 * exp(-abs(sin((angle - toward) * 0.5)) * 3.0) * smoothstep(0.0, 0.3, length(m));
  float field = 0.2 / (length(q) / (1.0 + spikes * 3.2 + reach * 3.0) + 0.001);
  for (int i = 0; i < 4; i++) {
    float n = float(i);
    vec2 at = vec2(0.45 * sin(t * (0.5 + n * 0.13) + n * 1.7), 0.3 * cos(t * (0.6 + n * 0.1) + n * 2.9));
    field += 0.045 / (length(p - at) + 0.001);
  }
  float body = smoothstep(0.98, 1.02, field);
  float rim = exp(-abs(field - 1.0) * 7.0);
  float sheen = exp(-abs(field - 1.55) * 5.0) * (0.5 + 0.5 * sin(angle + 2.2));
  vec3 color = uBase + duo(p.y + 0.5) * smoothstep(0.2, 1.0, field) * 0.12;
  // on paper dark is drawn as nothing, so the pool needs light there to become ink
  color = mix(color, uLight > 0.5 ? duo(0.5 + 0.5 * p.y) * 0.9 : uBase * 0.35, body);
  color += duo(0.5 + 0.5 * sin(angle)) * rim * 0.65 + vec3(1.0) * sheen * body * 0.2;
  fragColor = vec4(color, 1.0);
}
`;

// Dye in moving water, or bundles of flux lines in the same current.
const INK = `${HEADER}
void main() {
  int look = int(uVariant);
  vec2 p = centred() * 1.7;
  vec2 m = mouse() * 1.7;
  float t = uTime * 0.07;
  vec2 away = p - m;
  p += vec2(-away.y, away.x) * exp(-dot(away, away) * 4.0) * 1.4;
  vec2 q = p;
  for (int i = 0; i < 3; i++) {
    float n = float(i);
    q += 0.45 * vec2(fbm(q * 1.3 + t + n) - 0.47, fbm(q * 1.3 - t + n * 3.0) - 0.47) * 2.0;
  }
  float a = fbm(q * 1.5);
  float b = fbm(q * 1.5 + 7.0);
  vec3 color = uBase;
  if (look == 0) {
    color = mix(color, uAccent, smoothstep(0.42, 0.7, a) * 0.75);
    color = mix(color, uSecondary, smoothstep(0.45, 0.72, b) * 0.65);
    color += vec3(1.0) * pow(smoothstep(0.55, 0.85, a * b * 2.0), 2.0) * 0.18;
  } else {
    float level = q.y * 9.0 + a * 5.0;
    float line = stroke(fract(level) - 0.5, 0.035);
    float pulse = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(q.x * 3.0 - uTime * 1.4 + floor(level) * 2.0), 3.0);
    color += duo(hash(vec2(floor(level), 3.0))) * line * pulse * 0.6;
  }
  fragColor = vec4(color, 1.0);
}
`;

export const FLUID_SCENES: readonly Scene[] = [
  { id: "metal", label: "Flüssigmetall", colors: ["#0b0c12", "#8ea2ff", "#ff9ad5"], fragment: METAL, variants: ["chrome", "molten"] },
  { id: "ferro", label: "Ferrofluid", colors: ["#0e0c1a", "#7b61ff", "#36f9f6"], fragment: FERRO },
  { id: "ink", label: "Tinte im Wasser", colors: ["#07101a", "#ff4f7b", "#1fb6c9"], fragment: INK, variants: ["dye", "flux"] },
];
