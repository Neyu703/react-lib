export type GrainProps = {
    opacity?: number;
    /** Whether the grain flickers like film. */
    animated?: boolean;
    className?: string;
};
/** Film grain over a positioned box. It takes no clicks. */
export declare function Grain({ opacity, animated, className }: GrainProps): import("react").JSX.Element;
