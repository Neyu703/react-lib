/** Rows of `#rrggbb` colours, `null` where the image is see-through. */
export type PixelGrid = readonly (readonly (string | null)[])[];

/** What a pattern needs of a sprite, four bytes per pixel: tone, edge class, unused, body. */
export interface ToneMap {
  readonly width: number;
  readonly height: number;
  readonly data: Uint8Array;
}

export const EDGE_INNER = 1;
export const EDGE_OUTLINE = 2;

/** Two neighbouring tones further apart than this are drawn as an inner line. */
const CONTRAST = 0.12;

export type Rgb = readonly [number, number, number];

/** The three channels 0..255 of a `#rrggbb` colour. */
export const channels = (hex: string): Rgb => {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
};

const lightness = (hex: string): number => {
  const [red, green, blue] = channels(hex);
  return (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
};

/** One tone 0..1 per colour: half brightness, half rank by area, with a gap so that no two collapse. */
const toneTable = (pixels: PixelGrid): ReadonlyMap<string, number> => {
  const counts = new Map<string, number>();
  pixels.flat().forEach((colour) => {
    if (colour) counts.set(colour, (counts.get(colour) ?? 0) + 1);
  });
  const sorted = [...counts].sort(([a], [b]) => lightness(a) - lightness(b));
  const total = sorted.reduce((sum, [, count]) => sum + count, 0);
  const darkest = lightness(sorted[0]?.[0] ?? "#000000");
  const span = Math.max(1e-6, lightness(sorted.at(-1)?.[0] ?? "#ffffff") - darkest);
  const gap = Math.min(0.05, 0.5 / Math.max(1, sorted.length));
  let before = 0;
  let last = -1;
  const raw = sorted.map(([colour, count]): readonly [string, number] => {
    const rank = (before + count / 2) / total;
    before += count;
    last = Math.max((0.5 * (lightness(colour) - darkest)) / span + 0.5 * rank, last + gap);
    return [colour, last];
  });
  const low = raw[0]?.[1] ?? 0;
  const range = Math.max(1e-6, last - low);
  return new Map(raw.map(([colour, tone]) => [colour, (tone - low) / range]));
};

export const toneMap = (pixels: PixelGrid): ToneMap => {
  const height = pixels.length;
  const width = pixels[0]?.length ?? 0;
  const table = toneTable(pixels);
  const toneAt = (x: number, y: number): number | null => {
    const colour = pixels[y]?.[x];
    return colour ? Number(table.get(colour)) : null;
  };
  const data = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const tone = toneAt(x, y);
      if (tone === null) continue;
      const sides = [toneAt(x - 1, y), toneAt(x + 1, y), toneAt(x, y - 1), toneAt(x, y + 1)];
      const ahead = [toneAt(x + 1, y), toneAt(x, y + 1)];
      const edge = sides.includes(null)
        ? EDGE_OUTLINE
        : ahead.some((other) => other !== null && Math.abs(tone - other) > CONTRAST)
          ? EDGE_INNER
          : 0;
      data.set([Math.round(tone * 255), edge, 0, 255], (y * width + x) * 4);
    }
  return { width, height, data };
};
