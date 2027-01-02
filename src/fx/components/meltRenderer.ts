/** Draws two pictures as rounded tiles that flow into one shape. All lengths are shares of the width. */
export type Melt = {
  /** 0 apart, 1 merged. */
  draw(at: number): void;
  destroy(): void;
};

/** Height of the box per width, and the tile's size, centre while apart and way towards the middle. */
export const MELT = { ratio: 0.44, tile: 0.38, apart: 0.25, travel: 0.13, radius: 0.05 } as const;

const VERTEX = `#version 300 es
out vec2 vPosition;
uniform float uRatio;
void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vPosition = vec2(corner.x, (1.0 - corner.y) * uRatio);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}
`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 vPosition;
out vec4 fragColor;
uniform sampler2D uFirst;
uniform sampler2D uSecond;
uniform vec2 uCoverFirst;
uniform vec2 uCoverSecond;
uniform float uAt;
uniform float uRatio;
uniform float uTile;
uniform float uRadius;
uniform float uCentre;
uniform float uPixel;

float box(vec2 p) {
  vec2 q = abs(p) - vec2(uTile * 0.5 - uRadius);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
}

void main() {
  vec2 first = vPosition - vec2(uCentre, uRatio * 0.5);
  vec2 second = vPosition - vec2(1.0 - uCentre, uRatio * 0.5);
  float a = box(first);
  float b = box(second);
  // the closer the tiles, the wider the neck between them
  float k = max(0.0001, uAt * uTile * 0.3);
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  float shape = mix(b, a, h) - k * h * (1.0 - h);
  float alpha = 1.0 - smoothstep(-uPixel, uPixel, shape);
  // pictures swirl along the seam while they flow into each other
  float seam = exp(-pow((b - a) / (uTile * 0.5), 2.0)) * uAt;
  vec2 swirl = vec2(sin(vPosition.y * 38.0 + uAt * 4.0), cos(vPosition.x * 31.0 - uAt * 3.0)) * seam * 0.022;
  float blend = smoothstep(-k - uPixel, k + uPixel, b - a);
  vec3 one = texture(uFirst, ((first + swirl) / uTile) * uCoverFirst + 0.5).rgb;
  vec3 two = texture(uSecond, ((second - swirl) / uTile) * uCoverSecond + 0.5).rgb;
  fragColor = vec4(mix(two, one, blend) * alpha, alpha);
}
`;

/** Null without WebGL2. */
export function createMelt(canvas: HTMLCanvasElement, first: HTMLImageElement, second: HTMLImageElement): Melt | null {
  const gl = canvas.getContext("webgl2", { premultipliedAlpha: true, powerPreference: "low-power" });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const at = (name: string) => gl.getUniformLocation(program, name);
  [first, second].forEach((picture, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    const side = unit === 0 ? "First" : "Second";
    gl.uniform1i(at(`u${side}`), unit);
    // crop to a square, like object-fit: cover
    const shape = (picture.naturalWidth || 1) / (picture.naturalHeight || 1);
    gl.uniform2f(at(`uCover${side}`), Math.min(1, 1 / shape), Math.min(1, shape));
  });
  gl.uniform1f(at("uRatio"), MELT.ratio);
  gl.uniform1f(at("uTile"), MELT.tile);
  gl.uniform1f(at("uRadius"), MELT.radius);
  const uniforms = { at: at("uAt"), centre: at("uCentre"), pixel: at("uPixel") };

  return {
    draw(value) {
      const width = canvas.clientWidth || 1;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const wide = Math.round(width * ratio);
      const high = Math.round(width * MELT.ratio * ratio);
      if (canvas.width !== wide || canvas.height !== high) {
        canvas.width = wide;
        canvas.height = high;
        gl.viewport(0, 0, wide, high);
      }
      gl.uniform1f(uniforms.at, Math.max(0, value));
      gl.uniform1f(uniforms.centre, MELT.apart + MELT.travel * value);
      gl.uniform1f(uniforms.pixel, 1 / wide);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
