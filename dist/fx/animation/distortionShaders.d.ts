export type DistortionVariant = "ripple" | "mesh" | "metal" | "laser" | "strands" | "orb";
export declare const VERTEX = "#version 300 es\nin vec2 aPosition;\nin vec2 aOffset;\nout vec2 vUv;\nvoid main() {\n  vUv = vec2(aPosition.x, 1.0 - aPosition.y);\n  vec2 moved = aPosition + aOffset;\n  gl_Position = vec4(moved.x * 2.0 - 1.0, 1.0 - moved.y * 2.0, 0.0, 1.0);\n}\n";
export declare const FRAGMENTS: Record<DistortionVariant, string>;
