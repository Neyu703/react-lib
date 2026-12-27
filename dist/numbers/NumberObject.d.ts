export type NumberObjectVariant = "dice" | "abacus" | "tally" | "calendar" | "elevator";
type Props = {
    /** A whole number. Dice show 1 to 6, the abacus 0 to 99, tally marks 0 to 100; anything beyond is cut off. */
    value: number;
    /** Accessible name; the app says what is counted. */
    label: string;
    variant?: NumberObjectVariant;
    /** Head of the calendar sheet, e.g. the month. */
    caption?: string;
    className?: string;
};
/** A small number as a thing: a die, an abacus, tally marks, a calendar sheet or the floor display of a lift. */
export declare function NumberObject({ value, label, variant, caption, className }: Props): import("react").JSX.Element;
type ScoreboardProps = {
    home: number;
    away: number;
    homeLabel?: string;
    awayLabel?: string;
    className?: string;
};
/** Two scores on flip cards; the leading side is underlined. */
export declare function Scoreboard({ home, away, homeLabel, awayLabel, className }: ScoreboardProps): import("react").JSX.Element;
export {};
