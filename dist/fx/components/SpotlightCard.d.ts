import type { HTMLAttributes } from "react";
export type CardEffect = "spotlight" | "border" | "holo" | "glare" | "pixel";
export type SpotlightCardProps = HTMLAttributes<HTMLDivElement> & {
    /** What happens under the pointer: a soft light, a lit rim, rainbow foil, a sheen or a pixel wave. */
    effect?: CardEffect;
    /** Degrees the card leans towards a mouse pointer. 0 keeps it flat. */
    tilt?: number;
};
/** Writes the pointer position into the element's variables: pixels for gradients, 0..1 for shifts. */
export declare function trackPointer(element: HTMLElement, clientX: number, clientY: number): {
    px: number;
    py: number;
};
/** A card that answers the pointer with light, optionally leaning towards it. */
export declare function SpotlightCard({ effect, tilt, className, children, onPointerMove, onPointerLeave, ...rest }: SpotlightCardProps): import("react").JSX.Element;
