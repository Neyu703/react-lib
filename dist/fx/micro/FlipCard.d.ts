import { type ReactNode } from "react";
export type FlipCardProps = {
    front: ReactNode;
    back: ReactNode;
    /** Controlled side; leave out to let the card keep it. */
    flipped?: boolean;
    onFlip?: (flipped: boolean) => void;
    /** Name of the corner button that turns the card. */
    label?: string;
    className?: string;
};
/** Two sides of a card. A press on the card or its corner button turns it; the hidden side is inert. */
export declare function FlipCard({ front, back, flipped, onFlip, label, className }: FlipCardProps): import("react").JSX.Element;
