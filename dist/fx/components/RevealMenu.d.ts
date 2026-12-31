import { type ReactNode } from "react";
export type MenuEntry = {
    id: string;
    label: string;
    /** Second line, shown by the cards variant. */
    detail?: ReactNode;
    /** Colour of a bubble or a card. */
    tone?: string;
    onSelect: () => void;
};
export type RevealMenuProps = {
    /** Text and accessible name of the button. */
    label: string;
    entries: readonly MenuEntry[];
    /** stagger: a sheet slides out, big entries follow one by one. bubble: pills pop up. cards: a bar unfolds into cards. */
    variant?: "stagger" | "bubble" | "cards";
    className?: string;
};
/** A button that reveals a set of destinations. The same button closes it, as do Escape and a click outside. */
export declare function RevealMenu({ label, entries, variant, className }: RevealMenuProps): import("react").JSX.Element;
