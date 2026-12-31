import { HEADER } from "../glsl.js";
import type { Scene } from "../scenes.js";

// Specks in three depths: drifting, floating up against gravity, bursting out or snowing.
const PARTICLES = `${HEADER}
void main() {
  int look = int(uVariant);
  vec2 p = centred();
  vec2 m = mouse();
  float t = uTime * 0.12;
  vec3 color = uBase + duo(p.y + 0.5) * exp(-dot(p, p) * 3.0) * 0.08;
  if (look == 2) {
    vec2 q = p - m * 0.2;
    float r = length(q) + 0.001;
    float angle = atan(q.y, q.x) / 6.2831853 + 0.5;
    for (int i = 0; i < 3; i++) {
      float n = float(i);
      float spokes = 40.0 + n * 34.0;
      float spoke = floor(angle * spokes);
      float seed = hash(vec2(spoke, n + 2.0));
      float run = fract(seed * 9.0 + t * (1.0 + seed * 2.0));
      vec2 at = vec2((fract(angle * spokes) - 0.5) * 6.2831853 * r / spokes, r - run * run * 1.2);
      at.y *= 0.45;
      float speck = 0.0035 / (length(at) + 0.002) * smoothstep(0.02, 0.0, length(at) - 0.012);
      color += duo(seed) * speck * run * step(0.35, seed) * 1.6;
    }
  } else {
    for (int i = 0; i < 3; i++) {
      float depth = float(i) + 1.0;
      float size = 6.0 + depth * 5.0;
      vec2 q = p;
      if (look == 1) {
        vec2 away = p - m;
        q -= away * exp(-dot(away, away) * 9.0) * 0.4;
      }
      q = q * size + m * depth * 0.5;
      if (look == 0) q += vec2(t * depth * 0.7, t * 0.4);
      if (look == 1) q += vec2(sin(q.y * 0.6 + t * 3.0) * 0.4, -t * depth * 2.2);
      if (look == 3) q += vec2(sin(q.y * 0.4 + t * 2.0 + depth) * 0.6, t * depth * 5.0);
      vec2 cell = floor(q);
      float seed = hash(cell + depth * 19.0);
      vec2 offset = fract(q) - 0.5 - (vec2(hash(cell + 4.0), hash(cell + 8.0)) - 0.5) * 0.6;
      float radius = 0.04 + 0.08 * hash(cell + 11.0);
      float speck = look == 3
        ? step(max(abs(offset.x), abs(offset.y)), radius)
        : smoothstep(radius, radius * 0.3, length(offset)) + 0.25 * smoothstep(radius * 3.5, 0.0, length(offset));
      vec3 tone = look == 3 ? mix(uSecondary, vec3(1.0), 0.55) : duo(hash(cell + 2.0));
      color += tone * speck * step(0.62, seed) * (0.25 + depth * 0.18);
    }
  }
  fragColor = vec4(color, 1.0);
}
`;

// One glowing body: a liquid orb, orbiting rings or a watching eye that follows the pointer.
const ORB = `${HEADER}
void main() {
  int look = int(uVariant);
  // the widest look spans a little more than the height, so it shrinks in upright boxes
  float fit = max(1.0, 1.25 * uResolution.y / uResolution.x);
  vec2 p = centred() * fit;
  vec2 m = mouse() * fit;
  float t = uTime * 0.25;
  vec3 color = uBase;
  if (look == 0) {
    vec2 q = p - m * 0.12;
    float angle = atan(q.y, q.x);
    float wobble = (fbm(vec2(cos(angle), sin(angle)) * 1.8 + t) - 0.5) * 0.09;
    float d = length(q) - 0.27 - wobble;
    vec3 inner = duo(fbm(q * 4.0 - t + fbm(q * 3.0 + t) * 2.0) * 2.0 - 0.5);
    float body = smoothstep(0.006, -0.006, d);
    color = mix(color, inner * (0.18 + 0.55 * smoothstep(-0.27, 0.0, d)), body);
    color += inner * (0.006 / (abs(d) + 0.008) * 0.6 + exp(-max(d, 0.0) * 9.0) * 0.3 * (1.0 - body));
  } else if (look == 1) {
    for (int i = 0; i < 6; i++) {
      float n = float(i);
      vec2 q = rot(n * 0.55 + t * (mod(n, 2.0) < 1.0 ? 0.5 : -0.35)) * (p - m * 0.04 * n);
      q.y *= 1.0 + 0.5 * sin(t + n);
      float r = length(q);
      float d = abs(r - 0.1 - n * 0.065);
      float arc = 0.3 + 0.7 * pow(0.5 + 0.5 * cos(atan(q.y, q.x) - t * (3.0 - n * 0.3)), 2.0);
      color += duo(n / 5.0) * (0.0045 / (d + 0.003)) * arc;
    }
  } else {
    vec2 look_ = m * 0.14;
    float lid = abs(p.y) - 0.24 * (1.0 - pow(clamp(abs(p.x) / 0.55, 0.0, 1.0), 2.0));
    vec2 q = p - look_;
    float r = length(q);
    float angle = atan(q.y, q.x);
    float iris = smoothstep(0.205, 0.195, r);
    float flame = fbm(vec2(cos(angle), sin(angle)) * 5.0 + vec2(r * 9.0 - t * 4.0, t));
    float slit = smoothstep(0.004, -0.004, abs(q.x) - 0.04 * max(0.0, 1.0 - pow(q.y / 0.17, 2.0)) - 0.003);
    float open = smoothstep(0.004, -0.004, lid);
    vec3 eye = duo(r * 6.0 - 0.3 + flame * 0.6) * (0.25 + flame * 0.9) * iris * (1.0 - slit);
    color = mix(color, color + eye, open);
    color += uAccent * (stroke(lid, 0.002) * step(abs(p.x), 0.55) * 0.55 + exp(-max(lid, 0.0) * 14.0) * (1.0 - open) * 0.16);
  }
  fragColor = vec4(color, 1.0);
}
`;

// Glossy balls bouncing in the box; the pointer is one more ball that shoves the others.
const BUBBLES = `${HEADER}
float bounce(float x) {
  return abs(fract(x) * 2.0 - 1.0);
}

void main() {
  float aspect = uResolution.x / uResolution.y;
  vec2 p = gl_FragCoord.xy / uResolution.y;
  vec2 m = uPointer * vec2(aspect, 1.0);
  float t = uTime * 0.07;
  vec3 color = uBase;
  for (int i = 0; i < 22; i++) {
    float n = float(i);
    float radius = 0.045 + 0.075 * hash(vec2(n, 1.0));
    vec2 centre = vec2(
      radius + bounce(t * (0.4 + hash(vec2(n, 2.0))) + hash(vec2(n, 3.0))) * (aspect - 2.0 * radius),
      radius + bounce(t * (0.5 + hash(vec2(n, 4.0))) + hash(vec2(n, 5.0))) * (1.0 - 2.0 * radius));
    vec2 away = centre - m;
    centre += normalize(away + 0.0001) * max(0.0, 0.2 + radius - length(away)) * 0.8;
    vec2 q = (p - centre) / radius;
    float r = length(q);
    float body = smoothstep(1.0, 1.0 - 2.0 / (radius * uResolution.y), r);
    float z = sqrt(max(0.0, 1.0 - r * r));
    float light = max(0.0, dot(vec3(q, z), normalize(vec3(-0.5, 0.65, 0.6))));
    vec3 tone = duo(hash(vec2(n, 6.0)));
    vec3 ball = tone * (0.14 + 0.62 * light) + vec3(1.0) * pow(light, 22.0) * 0.6 + tone * pow(1.0 - z, 3.0) * 0.45;
    color = mix(color, ball, body);
  }
  fragColor = vec4(color, 1.0);
}
`;

export const SPACE_SCENES: readonly Scene[] = [
  { id: "particles", label: "Partikel", colors: ["#080a14", "#b69cff", "#5ce1ff"], fragment: PARTICLES, variants: ["drift", "antigravity", "burst", "snow"] },
  { id: "orb", label: "Kugel", colors: ["#0a0712", "#ff5ca8", "#6c7cff"], fragment: ORB, variants: ["orb", "rings", "eye"] },
  { id: "bubbles", label: "Bälle", colors: ["#0c0b18", "#ff7a59", "#7b61ff"], fragment: BUBBLES },
];
