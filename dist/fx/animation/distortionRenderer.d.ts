import { type DistortionVariant } from "./distortionShaders.js";
export type DistortionSurface = {
    destroy(): void;
};
/** Draws one distortion into the canvas until destroyed. Null without WebGL2. */
export declare function createDistortion(canvas: HTMLCanvasElement, variant: DistortionVariant, image: TexImageSource | null, still: boolean): DistortionSurface | null;
