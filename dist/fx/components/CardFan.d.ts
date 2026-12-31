import type { StackCard } from "./CardStack.js";
export type CardFanProps = {
    label: string;
    cards: readonly StackCard[];
    onSelect?: (id: string) => void;
    /** Degrees between two neighbours. */
    spread?: number;
    className?: string;
};
/** A hand of cards that bounces in. The one under the pointer or with focus stands up, the others make room. */
export declare function CardFan({ label, cards, onSelect, spread, className }: CardFanProps): import("react").JSX.Element;
