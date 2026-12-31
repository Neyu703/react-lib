import type { NavEntry } from "./GlidingNav.js";
export type OptionArcProps = {
    /** Accessible name. */
    label: string;
    options: readonly NavEntry[];
    value: string;
    onChange: (id: string) => void;
    className?: string;
};
/** A list bent along an arc: the chosen entry sits in the middle. Drag, scroll, tap or use the arrow keys. */
export declare function OptionArc({ label, options, value, onChange, className }: OptionArcProps): import("react").JSX.Element;
