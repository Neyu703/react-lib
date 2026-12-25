import type { EffectPreset } from "./types.js";
/** Five stops from dark to light around one `#rrggbb` colour. */
export declare const shades: (colour: string) => readonly string[];
/** Twenty rarity tiers, from common to rare. */
export declare const RARITY_TIERS: readonly EffectPreset[];
/** One modifier per mark pattern. Own ones are the same data with another colour. */
export declare const MODIFIER_EFFECTS: readonly EffectPreset[];
