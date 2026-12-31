import type { ReactNode } from "react";
export type StatChange = {
    /** Readable without the arrow, e.g. "12 % mehr als im Vormonat". */
    text: string;
    direction: "up" | "down" | "same";
    /** Whether the change is good news; without it the text stays neutral. */
    good?: boolean;
};
export type StatTileProps = {
    label: string;
    value: ReactNode;
    unit?: string;
    change?: StatChange;
    /** Below the number, e.g. a `Sparkline`. */
    children?: ReactNode;
    className?: string;
};
/** One key figure with its label and, if wanted, how it changed. */
export declare function StatTile({ label, value, unit, change, children, className }: StatTileProps): import("react").JSX.Element;
/** Tiles side by side, as many per row as fit. */
export declare function StatGrid({ children, className }: {
    children: ReactNode;
    className?: string;
}): import("react").JSX.Element;
