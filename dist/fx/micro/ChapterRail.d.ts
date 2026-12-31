export type Chapter = {
    id: string;
    label: string;
};
export type ChapterRailProps = {
    chapters: Chapter[];
    /** id of the chapter in view. */
    current: string;
    onSelect: (id: string) => void;
    label?: string;
    className?: string;
};
/** A slim rail of ticks for the chapters of a long page. Ticks near the pointer grow and show their name. */
export declare function ChapterRail({ chapters, current, onSelect, label, className }: ChapterRailProps): import("react").JSX.Element;
