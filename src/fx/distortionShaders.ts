export type DistortionVariant = "ripple" | "mesh" | "metal" | "laser" | "strands" | "orb";

export const VERTEX = `#version 300 es
in vec2 aPosition;
in vec2 aOffset;
out vec2 vUv;
void main() {
  vUv = vec2(aPosition.x, 1.0 - aPosition.y);
  vec2 moved = aPosition + aOffset;
  gl_Position = vec4(moved.x * 2.0 - 1.0, 1.0 - moved.y * 2.0, 0.0, 1.0);
}
`;

const HEAD = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 color;
uniform float uTime;
uniform float uAspect;
uniform vec2 uPointer;
uniform float uNear;
uniform vec3 uAccent;
uniform sampler2D uImage;
uniform vec3 uRipples[8];

// picture coordinates (origin top left) of the box, fitted like object-fit: cover
uniform vec2 uCover;
vec4 picture(vec2 uv) {
  vec2 at = (vec2(uv.x, 1.0 - uv.y) - 0.5) * uCover + 0.5;
  return texture(uImage, at);
}

float noise(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
  float b = fract(sin(dot(cell + vec2(1.0, 0.0), vec2(127.1, 311.7))) * 43758.5453);
  float c = fract(sin(dot(cell + vec2(0.0, 1.0), vec2(127.1, 311.7))) * 43758.5453);
  float d = fract(sin(dot(cell + vec2(1.0, 1.0), vec2(127.1, 311.7))) * 43758.5453);
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
`;

// colours are premultiplied, so the box behind shows through where alpha is low
export const FRAGMENTS: Record<DistortionVariant, string> = {
  ripple: `${HEAD}
void main() {
  vec2 push = vec2(0.0);
  float shine = 0.0;
  for (int i = 0; i < 8; i++) {
    float age = uTime - uRipples[i].z;
    if (uRipples[i].z <= 0.0 || age > 2.0) continue;
    vec2 away = (vUv - uRipples[i].xy) * vec2(uAspect, 1.0);
    float off = length(away) - age * 0.55;
    float wave = sin(off * 60.0) * exp(-off * off * 260.0) * exp(-age * 2.2);
    push += normalize(away + 1e-5) * wave * 0.035;
    shine += wave;
  }
  vec4 base = picture(vUv + push / vec2(uAspect, 1.0));
  color = vec4((base.rgb + shine * 0.18) * base.a, base.a);
}`,
  mesh: `${HEAD}
void main() {
  vec4 base = picture(vUv);
  color = vec4(base.rgb * base.a, base.a);
}`,
  metal: `${HEAD}
void main() {
  float cover = picture(vUv).a;
  vec2 p = vUv * vec2(uAspect, 1.0);
  float warp = noise(p * 2.5 + uTime * 0.18) + noise(p * 5.0 - uTime * 0.23) * 0.5;
  float toPointer = length((vUv - uPointer) * vec2(uAspect, 1.0));
  float band = sin((p.x + p.y * 0.6 + warp * 0.9 - uTime * 0.12) * 14.0 + exp(-toPointer * 4.0) * uNear * 5.0);
  float light = smoothstep(-1.0, 1.0, band);
  vec3 metal = mix(vec3(0.12, 0.13, 0.17), vec3(0.93, 0.95, 1.0), pow(light, 1.6));
  metal = mix(metal, uAccent, 0.35 * (1.0 - light) * warp);
  color = vec4(metal * cover, cover);
}`,
  laser: `${HEAD}
void main() {
  float aim = mix(0.5, uPointer.x, uNear);
  float sway = (noise(vec2(vUv.y * 4.0 - uTime * 3.0, uTime)) - 0.5) * 0.03;
  float x = (vUv.x - aim - sway * vUv.y) * uAspect;
  float core = 0.006 / (abs(x) + 0.004);
  float smoke = noise(vec2(x * 7.0, vUv.y * 5.0 - uTime * 1.4)) * exp(-abs(x) * 5.0);
  float floorGlow = 0.035 / (length(vec2(x, (1.0 - vUv.y) * 2.4)) + 0.03);
  float power = core + smoke * 0.55 + floorGlow;
  vec3 light = uAccent * power + vec3(core * core * 0.25);
  color = vec4(light, clamp(power, 0.0, 1.0));
}`,
  strands: `${HEAD}
void main() {
  vec3 light = vec3(0.0);
  float alpha = 0.0;
  float bend = exp(-pow((vUv.x - uPointer.x) * 4.0, 2.0)) * uNear * (uPointer.y - 0.5);
  for (int i = 0; i < 7; i++) {
    float n = float(i);
    float wave = sin(vUv.x * (3.0 + n * 0.6) + uTime * (0.5 + n * 0.11) + n) * 0.13;
    float fine = sin(vUv.x * 9.0 - uTime * 0.8 + n * 2.1) * 0.035;
    float y = 0.5 + (wave + fine) * sin(vUv.x * 3.14159) + bend;
    float line = 0.0022 / (abs(vUv.y - y) + 0.0018);
    vec3 hue = mix(uAccent, uAccent.gbr, n / 6.0);
    light += hue * line * 0.55;
    alpha += line * 0.55;
  }
  color = vec4(light, clamp(alpha, 0.0, 1.0));
}`,
  orb: `${HEAD}
void main() {
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0) * 2.3;
  float r = length(p);
  if (r > 1.0) {
    float halo = exp(-(r - 1.0) * 9.0) * 0.45;
    color = vec4(uAccent * halo, halo);
    return;
  }
  float depth = sqrt(1.0 - r * r);
  vec2 look = (uPointer - 0.5) * uNear * 0.6;
  // facets: the nearest of jittered cell centres, seen through the curved glass
  vec2 q = (p / (0.55 + depth) - look * depth) * 4.0 + vec2(uTime * 0.12, 0.0);
  vec2 cell = floor(q);
  float best = 9.0;
  float second = 9.0;
  float tone = 0.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 id = cell + vec2(float(x), float(y));
      vec2 seed = vec2(noise(id * 7.3), noise(id * 3.1 + 5.0));
      float d = length(q - id - seed);
      if (d < best) { second = best; best = d; tone = noise(id * 11.0 + uTime * 0.25); }
      else if (d < second) { second = d; }
    }
  }
  float edge = smoothstep(0.08, 0.0, second - best);
  vec3 body = mix(uAccent * 0.22, mix(uAccent, uAccent.brg, tone), tone * depth);
  body += edge * 0.45;
  body += pow(r, 4.0) * 0.5;
  body += smoothstep(0.34, 0.0, length(p - vec2(-0.36, -0.42) - look * 0.3)) * 0.8;
  float soft = smoothstep(1.0, 0.985, r);
  color = vec4(body * soft, soft);
}`,
};
