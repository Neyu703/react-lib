import type { StatusPillContract } from "../../shared/contracts.js";
/** A small coloured pill for a state (ok, warning, failure, neutral). */
export declare function StatusPill({ tone, live, className, children }: StatusPillContract & {
    className?: string;
}): import("react").JSX.Element;
