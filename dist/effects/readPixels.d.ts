import type { PixelGrid } from "./tones.js";
/**
 * The colours of a loaded image, its longest side scaled down to `resolution` without smoothing.
 * `null` if the browser gives no canvas or keeps the pixels of a foreign origin to itself.
 */
export declare const readPixels: (image: HTMLImageElement, resolution: number) => PixelGrid | null;
