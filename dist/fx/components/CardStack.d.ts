import { type ReactNode } from "react";
export type StackCard = {
    id: string;
    /** Name for screen readers. */
    label: string;
    content: ReactNode;
};
export type CardStackProps = {
    /** Accessible name of the stack. */
    label: string;
    cards: readonly StackCard[];
    /** "pile": a messy heap, throw the top card away. "swap": a staggered deck whose front card drops to the back. */
    variant?: "pile" | "swap";
    /** Moves on by itself after this many milliseconds; rests under the pointer and with focus. */
    autoPlay?: number;
    onChange?: (id: string) => void;
    nextLabel?: string;
    className?: string;
};
/** Cards on top of each other; the front one goes to the back by dragging, tapping "next" or the arrow keys. */
export declare function CardStack({ label, cards, variant, autoPlay, onChange, nextLabel, className, }: CardStackProps): import("react").JSX.Element;
