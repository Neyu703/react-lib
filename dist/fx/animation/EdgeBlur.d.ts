export type EdgeBlurProps = {
    edge?: "top" | "bottom" | "left" | "right";
    /** Depth of the blurred strip, any CSS length. */
    size?: string;
    /** Blur at the very edge in pixels. */
    strength?: number;
    className?: string;
};
/**
 * A blur that grows towards one edge. Put it inside a positioned box, over content that scrolls
 * underneath. It takes no clicks.
 */
export declare function EdgeBlur({ edge, size, strength, className }: EdgeBlurProps): import("react").JSX.Element;
