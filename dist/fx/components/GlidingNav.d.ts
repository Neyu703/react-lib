export type NavEntry = {
    id: string;
    label: string;
};
export type GlidingNavProps = {
    /** Accessible name. */
    label: string;
    entries: readonly NavEntry[];
    active: string;
    onSelect: (id: string) => void;
    /** pill: a pill glides over. goo: it stretches like a drop and throws bubbles. line: a column with a sliding line. */
    variant?: "pill" | "goo" | "line";
    className?: string;
};
/** Navigation whose marker travels from the old entry to the new one. */
export declare function GlidingNav({ label, entries, active, onSelect, variant, className }: GlidingNavProps): import("react").JSX.Element;
