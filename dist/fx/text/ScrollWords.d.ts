export type ScrollWordsProps = {
    text: string;
    /** `light`: words brighten as the block scrolls through. `float`: they also rise into place. */
    variant?: "light" | "float";
    className?: string;
};
/** Text that uncovers word by word with the scroll position, forwards and backwards. */
export declare function ScrollWords({ text, variant, className }: ScrollWordsProps): import("react").JSX.Element;
