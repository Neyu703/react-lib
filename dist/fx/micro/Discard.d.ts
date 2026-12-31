import { type ReactNode } from "react";
export type DiscardProps = {
    children: ReactNode;
    /** Turn true to destroy the content. */
    gone: boolean;
    /** Runs when nothing is left to see; remove the content then. */
    onGone: () => void;
    effect?: "shred" | "crumple";
    className?: string;
};
export declare const DISCARD_MS: {
    shred: number;
    crumple: number;
};
/** Makes a deletion visible: the content goes through the shredder or gets crumpled and tossed. */
export declare function Discard({ children, gone, onGone, effect, className }: DiscardProps): import("react").JSX.Element;
