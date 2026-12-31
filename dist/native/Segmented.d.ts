import type { SegmentedContract } from "../shared/contracts.js";
/** Two to four short options side by side; the marker slides to the chosen one and hides when none is. */
export declare function Segmented<T extends string>({ id, label, options, value, onPick, scale }: SegmentedContract<T> & {
    scale?: number;
}): import("react").JSX.Element;
