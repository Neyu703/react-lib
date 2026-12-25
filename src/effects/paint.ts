import { EDGE_INNER, EDGE_OUTLINE, type ToneMap } from "./tones.js";
import type { EffectLook, EffectPattern, EffectShape, MarkPattern } from "./types.js";

export const FRAMES = 8;

type Rgb = readonly [number, number, number];

interface Pixel {
  readonly x: number;
  readonly y: number;
  /** 0 darkest to 1 lightest colour of the sprite. */
  readonly tone: number;
  readonly edge: number;
  readonly rim: boolean;
  readonly frame: number;
  readonly width: number;
  readonly height: number;
  readonly ramp: (at: number) => Rgb;
  /** The two fixed colours of a pattern that has some, from the look or the pattern's own. */
  readonly accents: readonly [Rgb, Rgb];
}

/** One pattern of a rarity: the colour of a pixel, or `null` for a see-through one. */
type Shader = (pixel: Pixel) => Rgb | null;

const WHITE: Rgb = [255, 255, 255];
const BLACK: Rgb = [0, 0, 0];

const mix = (a: Rgb, b: Rgb, by: number): Rgb => [
  a[0] + (b[0] - a[0]) * by,
  a[1] + (b[1] - a[1]) * by,
  a[2] + (b[2] - a[2]) * by,
];

/** A stable random number 0..1 for a position. */
const hash = (x: number, y: number, seed: number): number => {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** A colour of the hue circle at the given lightness. */
const wheel = (light: number, strength: number, degrees: number): Rgb => {
  const part = (offset: number): number => {
    const hue = 0.5 + 0.5 * Math.cos(((degrees - offset) * Math.PI) / 180);
    return 255 * Math.min(1, Math.max(0, light + (hue - 0.5) * strength));
  };
  return [part(0), part(120), part(240)];
};

/** 1 → 0 → 1 over one loop. */
const swing = (frame: number): number => Math.abs(((frame % FRAMES) / FRAMES) * 2 - 1);

const wobble = (frame: number, phase: number, size: number): number =>
  Math.round(size * Math.sin(phase + (frame * Math.PI) / 4));

/** The colour of the marks: a light shade of the modifier, the figure under them is drawn darker. */
const markColour = (ramp: Pixel["ramp"]): Rgb => ramp(0.8);

/** A plus shaped star around every seed, so it reads as a shape and not as noise. */
const plus = (x: number, y: number, seed: (x: number, y: number) => boolean): boolean =>
  seed(x, y) || seed(x - 1, y) || seed(x + 1, y) || seed(x, y - 1) || seed(x, y + 1);

/**
 * What a modifier draws, apart by shape and movement and not only by colour.
 * `body` is the tone under the marks when the modifier colours the figure alone.
 */
interface Mark {
  readonly body: (pixel: Pixel) => number;
  readonly mark: (pixel: Pixel) => Rgb | null;
}

const MARKS: Readonly<Record<MarkPattern, Mark>> = {
  // Big still patches.
  blotch: {
    body: ({ tone }) => tone * 0.55,
    mark: ({ x, y, rim, ramp }) => (!rim && hash(x >> 2, y >> 2, 7) > 0.72 ? markColour(ramp) : null),
  },
  // Streaks running down.
  drip: {
    body: ({ tone }) => tone * 0.55,
    mark: ({ x, y, rim, frame, ramp }) => {
      const length = 3 + Math.floor(hash(x, 0, 11) * 5);
      const fall = (y - (frame >> 1) + Math.floor(hash(x, 1, 11) * 16) + 64) % 16;
      return !rim && hash(x, 2, 11) > 0.6 && fall < length ? markColour(ramp) : null;
    },
  },
  // Small corners drifting sideways.
  petals: {
    body: ({ tone }) => tone * 0.6,
    mark: ({ x, y, rim, frame, ramp }) => {
      const col = (x + wobble(frame, y / 3, 1) + 60) % 6;
      const row = (y - (frame >> 1) + 60) % 6;
      return !rim && col + row > 0 && col + row < 3 && hash(x >> 2, y >> 2, 13) > 0.4 ? markColour(ramp) : null;
    },
  },
  // Single grains rising.
  dust: {
    body: ({ tone }) => tone * 0.6,
    mark: ({ x, y, rim, frame, ramp }) => (!rim && hash(x, y + (frame >> 1), 17) > 0.9 ? markColour(ramp) : null),
  },
  // Glow from below.
  embers: {
    body: ({ tone, y, height }) => tone * (0.55 + (0.45 * y) / height),
    mark: ({ x, y, rim, frame, height }) =>
      !rim && y > height / 3 && hash(x, y + frame, 19) > 0.88 ? [255, 186, 66] : null,
  },
  // A lid on the top third.
  cap: {
    body: ({ tone }) => tone * 0.55,
    mark: ({ x, y, rim, height, ramp }) =>
      !rim && y < height / 3 + 2 * hash(x >> 1, 0, 23) ? markColour(ramp) : null,
  },
  // Still dark fissures.
  cracks: {
    body: ({ tone }) => tone,
    mark: ({ x, y, rim }) => {
      const line = (x + Math.floor(hash(0, y >> 2, 29) * 8)) % 9 === 0 || (y + (x >> 2)) % 11 === 0;
      return !rim && line && hash(x >> 2, y >> 2, 31) > 0.35 ? BLACK : null;
    },
  },
  // Flickering blocks, on the outline as well.
  sparks: {
    body: ({ tone }) => tone * 0.6,
    mark: ({ x, y, rim, frame, ramp }) =>
      hash(x >> 1, y >> 1, 37 + (frame >> 1)) > 0.9 ? (rim ? WHITE : markColour(ramp)) : null,
  },
  // Torn bands jumping.
  glitch: {
    body: ({ tone }) => tone * 0.6,
    mark: ({ x, y, frame, ramp }) => {
      if (hash(y >> 1, frame >> 1, 43) <= 0.72) return null;
      return (x + frame) % 6 < 3 ? markColour(ramp) : WHITE;
    },
  },
  // A still diagonal net.
  web: {
    body: ({ tone }) => 0.2 + tone * 0.8,
    mark: ({ x, y, rim, ramp }) =>
      !rim && ((x + y) % 7 === 0 || (x - y + 70) % 7 === 0) ? mix(ramp(0), BLACK, 0.3) : null,
  },
  // A dashed outline running around the figure.
  halo: {
    body: ({ tone }) => tone * 0.6,
    mark: ({ x, y, rim, frame, ramp }) => (rim && (x + y + frame) % 4 < 2 ? markColour(ramp) : null),
  },
  // Plus shaped stars blinking.
  twinkle: {
    body: ({ tone }) => tone * 0.6,
    mark: ({ x, y, frame, ramp }) =>
      plus(x, y, (cx, cy) => {
        const star = hash(cx, cy, 47);
        return star > 0.955 && (Math.floor(star * 983) + frame) % 8 < 5;
      })
        ? markColour(ramp)
        : null,
  },
};

const marked = (pattern: MarkPattern, pixel: Pixel): Rgb => {
  const { body, mark } = MARKS[pattern];
  return mark(pixel) ?? pixel.ramp(body(pixel));
};

export const isMarkPattern = (pattern: EffectPattern): pattern is MarkPattern => pattern in MARKS;

const SHADERS: Readonly<Record<EffectPattern, Shader>> = {
  plain: ({ tone, ramp }) => ramp(tone),
  facets: ({ x, y, tone, edge, frame, ramp }) => {
    const glint = hash(x >> 1, y >> 1, 3);
    if (glint > 0.9 && (Math.floor(glint * 997) + frame) % 8 < 2) return WHITE;
    const lift = edge === EDGE_INNER ? 0.25 : ((x >> 2) + (y >> 2)) % 2 ? 0.14 : -0.14;
    return ramp(tone + lift);
  },
  spectrum: ({ x, y, tone, rim, frame }) =>
    wheel(0.2 + 0.7 * tone, rim ? 0.25 : 0.8, ((Math.floor((x + y) / 3) + frame) % 8) * 45),
  prism: ({ x, y, tone, rim, frame }) => {
    const facet = Math.floor((x + 2 * y) / 9) * 3 + Math.floor((2 * x - y + 64) / 9) * 5;
    return wheel(0.3 + 0.62 * tone, rim ? 0.2 : 0.45, ((facet + frame) % 8) * 45);
  },
  flames: ({ x, y, tone, rim, frame, ramp }) => {
    const stripe = Math.floor((x - y + 64 + (frame >> 1) * 3) / 3) % 3 === 0;
    return !rim && stripe ? ramp(1 - tone) : ramp(tone * 0.7);
  },
  sweep: ({ x, y, tone, rim, frame, ramp }) => {
    const at = x + y - frame * 7 + 6;
    return !rim && at >= 0 && at < 3 ? WHITE : ramp(tone);
  },
  edges: ({ y, tone, edge, frame, ramp }) =>
    edge ? wheel(0.75, 0.5, (frame * 45 + y * 12) % 360) : ramp(tone),
  waves: ({ x, y, tone, rim, frame, ramp, accents }) => {
    if (rim) return accents[0];
    const band = Math.floor((y + wobble(frame, x / 2, 1.5) + 8) / 3) % 2;
    return band === 0 && (x + y) % 2 === 1 ? null : ramp(tone);
  },
  rays: ({ x, y, tone, rim, frame, width, height, ramp, accents }) => {
    if (rim) return accents[0];
    const angle = Math.atan2(y - height / 2, x - width / 2);
    const ray = Math.floor((angle / (2 * Math.PI)) * 16 + frame / 4 + 32) % 2;
    return ramp(tone * 0.75 + ray * 0.25);
  },
  rim: ({ y, tone, rim, frame, ramp, accents }) =>
    rim ? mix(accents[0], accents[1], swing(frame + Math.floor(y / 3))) : ramp(1 - tone),
  rings: ({ x, y, tone, rim, frame, width, height, ramp, accents }) => {
    if (rim) return accents[0];
    const distance = Math.floor(Math.hypot(x - width / 2, y - height / 2));
    return (distance - frame + 80) % 8 === 0 ? accents[1] : ramp(tone);
  },
  veins: ({ x, y, tone, edge, frame, ramp, accents }) =>
    edge === EDGE_INNER
      ? mix(accents[0], accents[1], swing(frame + Math.floor((x - y + 64) / 3)))
      : ramp(tone),
  split: ({ x, tone, rim, frame, width, ramp, accents }) => {
    const left = x + wobble(frame, 0, 2) < width / 2;
    if (rim) return left ? BLACK : WHITE;
    return left ? ramp(1 - tone) : mix(accents[0], accents[1], tone);
  },
  stars: ({ x, y, tone, rim, frame, ramp }) => {
    if (rim) return wheel(0.7, 0.8, (frame * 45 + x * 18 + y * 18) % 360);
    const star = hash(x, y, 41);
    return star > 0.93 && (Math.floor(star * 991) + frame) % 8 < 5 ? WHITE : ramp(tone);
  },
  blotch: (pixel) => marked("blotch", pixel),
  drip: (pixel) => marked("drip", pixel),
  petals: (pixel) => marked("petals", pixel),
  dust: (pixel) => marked("dust", pixel),
  embers: (pixel) => marked("embers", pixel),
  cap: (pixel) => marked("cap", pixel),
  cracks: (pixel) => marked("cracks", pixel),
  sparks: (pixel) => marked("sparks", pixel),
  glitch: (pixel) => marked("glitch", pixel),
  web: (pixel) => marked("web", pixel),
  halo: (pixel) => marked("halo", pixel),
  twinkle: (pixel) => marked("twinkle", pixel),
};

const channels = (hex: string): Rgb => {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
};

/** Turns five colour stops into a smooth gradient. */
const gradient = (colours: readonly string[]): ((at: number) => Rgb) => {
  const stops = colours.map(channels);
  return (at) => {
    const position = Math.min(0.9999, Math.max(0, at)) * (stops.length - 1);
    const index = Math.floor(position);
    return mix(stops[index] ?? BLACK, stops[index + 1] ?? BLACK, position - index);
  };
};

/** Where a shape brightens the figure. */
const SHAPES: Readonly<Record<EffectShape, (x: number, y: number) => boolean>> = {
  bars: (_, y) => y % 4 === 0,
  slants: (x, y) => (x + y) % 5 === 0,
  dots: (x, y) => x % 4 < 2 && y % 4 < 2,
  chevrons: (x, y) => (y + Math.abs((x % 8) - 4)) % 5 === 0,
  checks: (x, y) => ((x >> 2) + (y >> 2)) % 2 === 0,
};

/** The fixed colours of the patterns that have some, used when a look brings none. */
const ACCENTS: Partial<Record<EffectPattern, readonly [string, string]>> = {
  waves: ["#befff0", "#befff0"],
  rays: ["#782800", "#782800"],
  rim: ["#960c1e", "#ff5430"],
  rings: ["#ffd65a", "#ffe896"],
  veins: ["#167874", "#96ffd6"],
  split: ["#00323c", "#78ffeb"],
};

/** Calls `write` for every pixel of the image, with `null` for the see-through ones. */
const eachPixel = (
  { width, height, data }: ToneMap,
  { pattern, colours, accents }: EffectLook,
  frame: number,
  write: (at: number, pixel: Pixel | null) => void,
): void => {
  const ramp = gradient(colours);
  const [first, second] = accents ?? ACCENTS[pattern] ?? ["#000000", "#ffffff"];
  const fixed: readonly [Rgb, Rgb] = [channels(first), channels(second)];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const at = (y * width + x) * 4;
      const edge = Number(data[at + 1]);
      write(
        at,
        data[at + 3] === 255
          ? {
              x,
              y,
              tone: Number(data[at]) / 255,
              edge,
              rim: edge === EDGE_OUTLINE,
              frame,
              width,
              height,
              ramp,
              accents: fixed,
            }
          : null,
      );
    }
};

/** Draws only the marks of a look over what `target` already holds, so the look below stays readable. */
export const overlay = (
  tones: ToneMap,
  look: EffectLook & { readonly pattern: MarkPattern },
  frame: number,
  target: Uint8ClampedArray,
): void =>
  eachPixel(tones, look, frame, (at, pixel) => {
    const colour = pixel && MARKS[look.pattern].mark(pixel);
    if (colour) target.set([...colour, 255], at);
  });

/** Fills `target` (RGBA, as large as the image) with one animation frame of a look. */
export const paint = (tones: ToneMap, look: EffectLook, frame: number, target: Uint8ClampedArray): void =>
  eachPixel(tones, look, frame, (at, pixel) => {
    const base = pixel && SHADERS[look.pattern](pixel);
    const shaped = look.shape && pixel && !pixel.rim && SHAPES[look.shape](pixel.x, pixel.y);
    const colour = base && shaped ? mix(base, WHITE, 0.4) : base;
    target.set(colour ? [...colour, 255] : [0, 0, 0, 0], at);
  });
