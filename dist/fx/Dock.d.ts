import { type ReactNode } from "react";
export type DockItem = {
    id: string;
    /** Accessible name, also shown as tooltip. */
    label: string;
    icon: ReactNode;
    active?: boolean;
    onSelect: () => void;
};
export type DockProps = {
    items: readonly DockItem[];
    /** Accessible name of the bar. */
    label: string;
    /** Size of the item under the mouse, as a factor. */
    zoom?: number;
    className?: string;
};
/** A bar of icon buttons that grow as the mouse comes near. Nothing moves around them. */
export declare function Dock({ items, label, zoom, className }: DockProps): import("react").JSX.Element;
