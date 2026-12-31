export type RatingProps = {
    label: string;
    /** 0 means not rated yet. */
    value: number;
    onChange: (value: number) => void;
    /** One word per star, shown while pointing at it; their number sets how many stars there are. */
    captions?: string[];
    disabled?: boolean;
    className?: string;
};
/** Stars that show what you are about to give before you give it. Radio buttons underneath. */
export declare function Rating({ label, value, onChange, captions, disabled, className }: RatingProps): import("react").JSX.Element;
