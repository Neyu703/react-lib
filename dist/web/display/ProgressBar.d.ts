import type { ProgressBarContract } from "../../shared/contracts.js";
/** A bar for a known share of work (`value`) or, without `value`, one that slides while work is unknown. */
export declare function ProgressBar({ value, label }: ProgressBarContract): import("react").JSX.Element;
