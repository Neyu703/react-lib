import { type ReactNode } from "react";
export interface SwipeAction {
    label: string;
    onSelect: () => void;
    tone?: "neutral" | "danger";
}
export type SwipeRowProps = {
    actions: SwipeAction[];
    children: ReactNode;
    /** Name of the button that opens the actions without swiping. */
    toggleLabel?: string;
    className?: string;
};
/** A list row whose actions slide in from the end: it follows the finger and snaps open or shut.
 *  The same actions open with the button at the end of the row; Escape closes them. */
export declare function SwipeRow({ actions, children, toggleLabel, className }: SwipeRowProps): import("react").JSX.Element;
