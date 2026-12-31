import { type HTMLAttributes } from "react";
export type DecayCardProps = HTMLAttributes<HTMLDivElement> & {
    /** Strongest displacement in px, reached with a fast pointer. */
    strength?: number;
};
/** Content that tears apart while the pointer races over it and heals as soon as it rests. */
export declare function DecayCard({ strength, className, children, onPointerMove, ...rest }: DecayCardProps): import("react").JSX.Element;
