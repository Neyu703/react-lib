import type { ProgressBarContract } from "../shared/contracts.js";
/** A bar for a known share of work (`value`) or, without `value`, a piece that sweeps while work is unknown. */
export declare function ProgressBar({ value, label, scale }: ProgressBarContract & {
    scale?: number;
}): import("react").JSX.Element;
