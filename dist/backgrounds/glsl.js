/** Uniforms and helpers every fragment shader starts with. */
export const HEADER = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uPointer;
uniform vec3 uBase;
uniform vec3 uAccent;
uniform vec3 uSecondary;
uniform float uVariant;
uniform float uLight;
// the last four presses: where (0 to 1) and how many seconds ago
uniform vec3 uClick0;
uniform vec3 uClick1;
uniform vec3 uClick2;
uniform vec3 uClick3;
uniform float uPress;
uniform float uTravel;
uniform float uHasImage;
uniform float uImageAspect;
uniform sampler2D uImage;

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

vec3 duo(float t) {
  return mix(uAccent, uSecondary, clamp(t, 0.0, 1.0));
}

mat2 rot(float a) {
  return mat2(cos(a), -sin(a), sin(a), cos(a));
}

// Pixel and pointer around the centre, one unit being the height of the box.
vec2 centred() {
  return (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
}

vec2 mouse() {
  return (uPointer - 0.5) * vec2(uResolution.x / uResolution.y, 1.0);
}

// Anti-aliased line of half width w at distance d.
float stroke(float d, float w) {
  return 1.0 - smoothstep(w, w + fwidth(d) * 1.5, abs(d));
}
`;
