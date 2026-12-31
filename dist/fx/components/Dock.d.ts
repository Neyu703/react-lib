import { type ReactNode } from "react";
export type DockItem = {
    id: string;
    /** Accessible name, also shown as a bubble above the item. */
    label: string;
    icon: ReactNode;
    active?: boolean;
    /** Colour of the tile in the glass variant. */
    tone?: string;
    onSelect: () => void;
};
export type DockProps = {
    items: readonly DockItem[];
    /** Accessible name of the bar. */
    label: string;
    /** Size of the item under the mouse, as a factor. */
    zoom?: number;
    /** "glass": coloured tiles behind frosted panes. */
    variant?: "plain" | "glass";
    className?: string;
};
/** A bar of icon buttons that swell as the mouse comes near and push their neighbours aside. */
export declare function Dock({ items, label, zoom, variant, className }: DockProps): import("react").JSX.Element;
