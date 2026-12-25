import type { EffectPreset, EffectPattern, EffectShape, MarkPattern } from "./types.js";

/** Five stops from dark to light around one `#rrggbb` colour. */
export const shades = (colour: string): readonly string[] =>
  [-0.7, -0.35, 0, 0.35, 0.7].map((by) => {
    const value = Number.parseInt(colour.slice(1), 16);
    const channel = (shift: number): string => {
      const from = (value >> shift) & 255;
      const to = Math.round(from + ((by < 0 ? 0 : 255) - from) * Math.abs(by));
      return to.toString(16).padStart(2, "0");
    };
    return `#${channel(16)}${channel(8)}${channel(0)}`;
  });

const tier = (name: string, pattern: EffectPattern, stops: string, shape?: EffectShape): EffectPreset => ({
  id: name.toLowerCase(),
  name,
  pattern,
  colours: stops.split(" ").map((stop) => `#${stop}`),
  ...(shape && { shape }),
});

/** Twenty rarity tiers, from common to rare. */
export const RARITY_TIERS: readonly EffectPreset[] = [
  tier("Bronze", "plain", "2b1208 5e2c14 9c5326 cf8a4e f3c99a"),
  tier("Silver", "plain", "1f2430 4d5566 8790a3 c3cad6 f4f7fb", "bars"),
  tier("Gold", "plain", "3a2206 7d4a0c c4841a f0bf3c fff0a8", "slants"),
  tier("Emerald", "plain", "04241a 0b5c3c 13985c 52d68a d2ffe0"),
  tier("Sapphire", "plain", "08102e 14307a 2458c8 5c9cf4 d4ecff", "dots"),
  tier("Ruby", "plain", "2a0612 7a1027 c4213f f0606c ffd2c8", "chevrons"),
  tier("Amethyst", "plain", "1a0830 46187a 7c36c0 b478ec eed8ff", "checks"),
  tier("Diamond", "facets", "14506a 2e98b8 70d0e4 bff2f8 ffffff"),
  tier("Rainbow", "spectrum", "8a1c1c c47a12 2f8f3a 2458c8 e9a8ff"),
  tier("Prismatic", "prism", "5a5a8a 8ac0d8 b8e8c0 f0d8a8 ffe0f0"),
  tier("Exotic", "flames", "2a0a4a c4186c ff7a2a ffe14a b8ff5a"),
  tier("Divine", "sweep", "8a5a1c c9a0c8 f0d8ec fff3cf ffffff"),
  tier("Transcendent", "edges", "8aa0c8 c8d6f0 dce6fa eef3ff ffffff"),
  tier("Ethereal", "waves", "2c8296 4ca8b0 78ccc4 a8e8d8 d6fff4"),
  tier("Godly", "rays", "6a3400 e08a00 ffd21a fff27a ffffff"),
  tier("Ungodly", "rim", "050308 12081a 2a0f30 5a1030 a81428"),
  tier("Eternal", "rings", "081e3c 143c58 20506c 2a6482 327896"),
  tier("Primordial", "veins", "0d1418 18262b 263a3e 3a5354 587674"),
  tier("Paradox", "split", "28003c 6a1c80 a830a8 e048c8 ff5adc"),
  tier("Omega", "stars", "000000 04040c 0a0a1c 16163a 262660"),
];

const modifier = (name: string, pattern: MarkPattern, colour: string): EffectPreset => ({
  id: name.toLowerCase(),
  name,
  pattern,
  colours: shades(colour),
});

/** One modifier per mark pattern. Own ones are the same data with another colour. */
export const MODIFIER_EFFECTS: readonly EffectPreset[] = [
  modifier("Toxic", "drip", "#7fd12a"),
  modifier("Frozen", "cap", "#a8e4ff"),
  modifier("Electric", "sparks", "#ffe53a"),
  modifier("Lava", "embers", "#ff4a1c"),
  modifier("Crystal", "blotch", "#e0a0ff"),
  modifier("Vampiric", "halo", "#8a0f38"),
  modifier("Cursed", "cracks", "#4a1f66"),
  modifier("Cosmic", "twinkle", "#3a22b8"),
  modifier("Bloom", "petals", "#ff8ac0"),
  modifier("Sandy", "dust", "#d8b46a"),
  modifier("Glitched", "glitch", "#28e0d0"),
  modifier("Webbed", "web", "#d8d8e8"),
];
