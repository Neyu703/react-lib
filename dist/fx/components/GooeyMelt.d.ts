export type MeltPicture = {
    /** From another origin it needs CORS, otherwise the tiles only overlap. */
    src: string;
    alt: string;
};
export type GooeyMeltProps = {
    first: MeltPicture;
    second: MeltPicture;
    /** Controlled state; leave out to let the component keep it. */
    merged?: boolean;
    defaultMerged?: boolean;
    onMergedChange?: (merged: boolean) => void;
    mergeLabel?: string;
    splitLabel?: string;
    className?: string;
};
/** Two pictures that flow into one shape when dragged together. A tap or Enter does the same, Escape separates them. */
export declare function GooeyMelt({ first, second, merged, defaultMerged, onMergedChange, mergeLabel, splitLabel, className, }: GooeyMeltProps): import("react").JSX.Element;
