import { type ReactNode } from "react";
export type FanItem = {
    /** Name of the item, also its tooltip. */
    label: string;
    content: ReactNode;
    href?: string;
};
export type FanStackProps = {
    /** Name of the whole stack, e.g. "3 Quellen". */
    label: string;
    items: FanItem[];
    /** pins: round avatars that spread in a row. cards: sources that fan out. folder: files that float out of a folder. */
    variant?: "pins" | "cards" | "folder";
    /** pins only: how many are shown before the rest is counted. */
    max?: number;
    className?: string;
};
/** A pile that spreads out when pointed at, focused or pressed, so every item can be picked. */
export declare function FanStack({ label, items, variant, max, className }: FanStackProps): import("react").JSX.Element;
