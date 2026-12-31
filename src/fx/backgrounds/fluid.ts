/**
 * A small fluid solver on a grid: semi-Lagrangian advection, vorticity confinement and a
 * pressure projection that keeps the flow free of sources.
 */
export type Fluid = {
  readonly columns: number;
  readonly rows: number;
  u: Float32Array;
  v: Float32Array;
  /** Dye per cell as premultiplied red, green, blue (0 to 255) and density (0 to 1). */
  dye: [Float32Array, Float32Array, Float32Array, Float32Array];
};

const ITERATIONS = 18;

export function createFluid(columns: number, rows: number): Fluid {
  const field = () => new Float32Array(columns * rows);
  return { columns, rows, u: field(), v: field(), dye: [field(), field(), field(), field()] };
}

/** Pushes the water around a point and drops dye there. Lengths are in cells. */
export function stir(
  fluid: Fluid,
  x: number,
  y: number,
  forceX: number,
  forceY: number,
  color: readonly [number, number, number],
  radius: number,
): void {
  const { columns, rows } = fluid;
  const reach = Math.ceil(radius * 2);
  for (let j = Math.max(1, Math.floor(y) - reach); j <= Math.min(rows - 2, Math.floor(y) + reach); j++) {
    for (let i = Math.max(1, Math.floor(x) - reach); i <= Math.min(columns - 2, Math.floor(x) + reach); i++) {
      const weight = Math.exp(-((i - x) ** 2 + (j - y) ** 2) / (radius * radius));
      const at = j * columns + i;
      fluid.u[at]! += forceX * weight;
      fluid.v[at]! += forceY * weight;
      const added = weight * 0.35;
      for (let c = 0; c < 3; c++) fluid.dye[c]![at] = fluid.dye[c]![at]! * (1 - added) + color[c]! * added;
      fluid.dye[3][at] = fluid.dye[3][at]! * (1 - added) + added;
    }
  }
}

function sample(field: Float32Array, columns: number, rows: number, x: number, y: number): number {
  const cx = Math.min(columns - 1.001, Math.max(0, x));
  const cy = Math.min(rows - 1.001, Math.max(0, y));
  const i = Math.floor(cx);
  const j = Math.floor(cy);
  const fx = cx - i;
  const fy = cy - j;
  const at = j * columns + i;
  const top = field[at]! + (field[at + 1]! - field[at]!) * fx;
  const below = field[at + columns]! + (field[at + columns + 1]! - field[at + columns]!) * fx;
  return top + (below - top) * fy;
}

function advect(fluid: Fluid, field: Float32Array, delta: number, keep: number): Float32Array {
  const { columns, rows, u, v } = fluid;
  const next = new Float32Array(field.length);
  for (let j = 1; j < rows - 1; j++) {
    for (let i = 1; i < columns - 1; i++) {
      const at = j * columns + i;
      next[at] = sample(field, columns, rows, i - u[at]! * delta, j - v[at]! * delta) * keep;
    }
  }
  return next;
}

/** Feeds the small eddies that the coarse grid would otherwise smear away. */
function confine(fluid: Fluid, delta: number, strength: number): void {
  const { columns, rows, u, v } = fluid;
  const curl = new Float32Array(columns * rows);
  for (let j = 1; j < rows - 1; j++) {
    for (let i = 1; i < columns - 1; i++) {
      const at = j * columns + i;
      curl[at] = (v[at + 1]! - v[at - 1]! - u[at + columns]! + u[at - columns]!) / 2;
    }
  }
  for (let j = 2; j < rows - 2; j++) {
    for (let i = 2; i < columns - 2; i++) {
      const at = j * columns + i;
      const gx = (Math.abs(curl[at + 1]!) - Math.abs(curl[at - 1]!)) / 2;
      const gy = (Math.abs(curl[at + columns]!) - Math.abs(curl[at - columns]!)) / 2;
      const length = Math.hypot(gx, gy) + 1e-5;
      u[at]! += (gy / length) * curl[at]! * strength * delta;
      v[at]! -= (gx / length) * curl[at]! * strength * delta;
    }
  }
}

function project(fluid: Fluid): void {
  const { columns, rows, u, v } = fluid;
  const divergence = new Float32Array(columns * rows);
  let pressure = new Float32Array(columns * rows);
  let next = new Float32Array(columns * rows);
  for (let j = 1; j < rows - 1; j++) {
    for (let i = 1; i < columns - 1; i++) {
      const at = j * columns + i;
      divergence[at] = (u[at + 1]! - u[at - 1]! + v[at + columns]! - v[at - columns]!) / 2;
    }
  }
  for (let pass = 0; pass < ITERATIONS; pass++) {
    for (let j = 1; j < rows - 1; j++) {
      for (let i = 1; i < columns - 1; i++) {
        const at = j * columns + i;
        next[at] = (pressure[at - 1]! + pressure[at + 1]! + pressure[at - columns]! + pressure[at + columns]! - divergence[at]!) / 4;
      }
    }
    [pressure, next] = [next, pressure];
  }
  for (let j = 1; j < rows - 1; j++) {
    for (let i = 1; i < columns - 1; i++) {
      const at = j * columns + i;
      u[at]! -= (pressure[at + 1]! - pressure[at - 1]!) / 2;
      v[at]! -= (pressure[at + columns]! - pressure[at - columns]!) / 2;
    }
  }
}

export function stepFluid(fluid: Fluid, delta: number): void {
  confine(fluid, delta, 9);
  project(fluid);
  const keep = Math.exp(-delta * 0.25);
  const u = advect(fluid, fluid.u, delta, keep);
  const v = advect(fluid, fluid.v, delta, keep);
  fluid.u = u;
  fluid.v = v;
  const fade = Math.exp(-delta * 0.35);
  fluid.dye = fluid.dye.map((field) => advect(fluid, field, delta, fade)) as Fluid["dye"];
}

/** Writes the dye as straight-alpha RGBA pixels, one per cell. */
export function paintFluid(fluid: Fluid, pixels: Uint8ClampedArray): void {
  const [red, green, blue, density] = fluid.dye;
  for (let at = 0; at < density.length; at++) {
    const amount = density[at]!;
    const by = amount > 0.001 ? 1 / amount : 0;
    pixels[at * 4] = red[at]! * by;
    pixels[at * 4 + 1] = green[at]! * by;
    pixels[at * 4 + 2] = blue[at]! * by;
    pixels[at * 4 + 3] = Math.min(1, amount * 1.3) * 255;
  }
}
