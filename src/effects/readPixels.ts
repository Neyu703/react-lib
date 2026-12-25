import type { PixelGrid } from "./tones.js";

const hex = (value: number): string => value.toString(16).padStart(2, "0");

/**
 * The colours of a loaded image, its longest side scaled down to `resolution` without smoothing.
 * `null` if the browser gives no canvas or keeps the pixels of a foreign origin to itself.
 */
export const readPixels = (image: HTMLImageElement, resolution: number): PixelGrid | null => {
  const scale = Math.min(1, resolution / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  context.imageSmoothingEnabled = false;
  context.drawImage(image, 0, 0, width, height);
  let data: Uint8ClampedArray;
  try {
    data = context.getImageData(0, 0, width, height).data;
  } catch {
    return null;
  }
  return Array.from({ length: height }, (_row, y) =>
    Array.from({ length: width }, (_cell, x) => {
      const at = (y * width + x) * 4;
      // half see-through pixels count as see-through: pixel art has hard edges
      if (Number(data[at + 3]) < 128) return null;
      return `#${hex(Number(data[at]))}${hex(Number(data[at + 1]))}${hex(Number(data[at + 2]))}`;
    }),
  );
};
