import type { ReactNode } from "react";
import type { StatTileContract } from "../../shared/contracts.js";
export type { StatChange } from "../../shared/contracts.js";
export type StatTileProps = StatTileContract & {
    className?: string;
};
/** One key figure with its label and, if wanted, how it changed. */
export declare function StatTile({ label, value, unit, change, children, className }: StatTileProps): import("react").JSX.Element;
/** Tiles side by side, as many per row as fit. */
export declare function StatGrid({ children, className }: {
    children: ReactNode;
    className?: string;
}): import("react").JSX.Element;
