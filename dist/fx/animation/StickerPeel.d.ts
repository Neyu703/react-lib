import { type ReactNode } from "react";
export type StickerPeelProps = {
    children: ReactNode;
    /** Accessible name, e.g. "Sticker, draggable". */
    label: string;
    className?: string;
};
/** A sticker whose corner curls up, and that can be picked up and put somewhere else. */
export declare function StickerPeel({ children, label, className }: StickerPeelProps): import("react").JSX.Element;
