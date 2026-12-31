import type { HTMLAttributes } from "react";
export type SpotlightCardProps = HTMLAttributes<HTMLDivElement> & {
    /** Degrees the card leans towards a mouse pointer. 0 keeps it flat. */
    tilt?: number;
};
/** A card with a light under the pointer, optionally leaning towards it. */
export declare function SpotlightCard({ tilt, className, children, ...rest }: SpotlightCardProps): import("react").JSX.Element;
