export type BallPitProps = {
    count?: number;
    /** Hex or any CSS colour, dealt out over the balls. */
    colors?: readonly string[];
    /** Downwards pull in pixels per second squared; 0 lets them float. */
    gravity?: number;
    className?: string;
};
/** Glossy balls that really bump into each other; the pointer shoves them, a press blows them apart. */
export declare function BallPit({ count, colors, gravity, className }: BallPitProps): import("react").JSX.Element;
