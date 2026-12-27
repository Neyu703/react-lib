/** 1 while the number grows, -1 while it shrinks. */
export type Direction = 1 | -1;
/** The old content leaves while the new one arrives in the same place; how, is up to the CSS of the variant. */
export declare function Swap({ children, direction, delay }: {
    children: string;
    direction: Direction;
    delay?: number;
}): import("react").JSX.Element;
export type CharacterVariant = "odometer" | "slot" | "roll" | "flip" | "stagger";
/**
 * Draws a written number character by character. Places are counted from the right, so the ones stay the ones when the
 * number gets longer.
 */
export declare function Characters({ text, direction, variant, }: {
    text: string;
    direction: Direction;
    variant: CharacterVariant;
}): import("react").JSX.Element[];
