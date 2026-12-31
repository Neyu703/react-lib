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
export declare function createFluid(columns: number, rows: number): Fluid;
/** Pushes the water around a point and drops dye there. Lengths are in cells. */
export declare function stir(fluid: Fluid, x: number, y: number, forceX: number, forceY: number, color: readonly [number, number, number], radius: number): void;
export declare function stepFluid(fluid: Fluid, delta: number): void;
/** Writes the dye as straight-alpha RGBA pixels, one per cell. */
export declare function paintFluid(fluid: Fluid, pixels: Uint8ClampedArray): void;
