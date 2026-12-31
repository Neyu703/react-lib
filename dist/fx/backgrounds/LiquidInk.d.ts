export type LiquidInkProps = {
    /** `#rrggbb` inks, taken in turn. */
    colors?: readonly string[];
    /** Cells along the longer side; more is finer and dearer. */
    detail?: number;
    className?: string;
};
/**
 * Ink in simulated water. The pointer drags it along; left alone it keeps swirling. The canvas
 * is see-through, so it sits on a light or a dark ground.
 */
export declare function LiquidInk({ colors, detail, className }: LiquidInkProps): import("react").JSX.Element;
