import type { EffectLook } from "../../effects/types.js";
type Props = {
    /** One image, every effect is drawn from it at runtime. A foreign origin needs CORS. */
    src: string;
    /** Accessible name; empty for decoration. Name the effect here if it matters. */
    alt: string;
    /** Recolours the image, e.g. one of `RARITY_TIERS`. */
    look?: EffectLook;
    /** A mark pattern drawn over `look`, or alone, e.g. one of `MODIFIER_EFFECTS`. */
    modifier?: EffectLook;
    /** Longest side in pixels the effect is computed at; larger images are scaled down. */
    resolution?: number;
    className?: string;
};
/**
 * A pixel image with a rarity and a modifier effect. Shows the plain image while loading, without an
 * effect, or when its pixels cannot be read. Stands still with reduced motion or `data-motion="off"`.
 */
export declare function EffectImage({ src, alt, look, modifier, resolution, className }: Props): import("react").JSX.Element;
export {};
