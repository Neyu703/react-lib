/** Modifier patterns: marks that differ by shape and movement, drawn on the figure or over a rarity. */
export type MarkPattern =
  | "blotch"
  | "drip"
  | "petals"
  | "dust"
  | "embers"
  | "cap"
  | "cracks"
  | "sparks"
  | "glitch"
  | "web"
  | "halo"
  | "twinkle";

/** How an effect moves its colours over an image. Every pattern works with any five colour stops. */
export type EffectPattern =
  | "plain"
  | "facets"
  | "spectrum"
  | "prism"
  | "flames"
  | "sweep"
  | "edges"
  | "waves"
  | "rays"
  | "rim"
  | "rings"
  | "veins"
  | "split"
  | "stars"
  | MarkPattern;

/** A faint still shape on top, so that effects differ without their colour. */
export type EffectShape = "bars" | "slants" | "dots" | "chevrons" | "checks";

/** One effect as pure data. */
export type EffectLook = {
  pattern: EffectPattern;
  /** Five `#rrggbb` stops from dark to light; `shades` makes them from one colour. */
  colours: readonly string[];
  /** The two fixed colours of `waves`, `rays`, `rim`, `rings`, `veins` and `split`. */
  accents?: readonly [string, string];
  shape?: EffectShape;
};

export type EffectPreset = EffectLook & { id: string; name: string };
