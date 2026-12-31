import { type ReactNode } from "react";
import type { StatTileContract } from "../shared/contracts.js";
/** One key figure with its label and, if wanted, how it changed. */
export declare function StatTile({ label, value, unit, change, children }: StatTileContract): import("react").JSX.Element;
/** Tiles side by side, as many per row as fit. */
export declare function StatGrid({ children }: {
    children: ReactNode;
}): import("react").JSX.Element;
