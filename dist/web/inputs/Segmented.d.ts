import type { SegmentedContract } from "../../shared/contracts.js";
/** Equal-width option buttons with a thumb that slides under the pressed one (hidden when none is pressed). */
export declare function Segmented<T extends string>({ label, options, value, onPick, id, variant, }: SegmentedContract<T> & {
    /** rubber: the thumb stretches on its way and snaps into shape. */
    variant?: "rubber";
}): import("react").JSX.Element;
