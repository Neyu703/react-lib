type Props = {
    /** Percent done, 0 to 100 (values outside are clamped). Leave out for an indeterminate bar. */
    value?: number;
    /** Accessible name of the bar; the app says what is progressing. */
    label: string;
};
/** A bar for a known share of work (`value`) or, without `value`, one that slides while work is unknown. */
export declare function ProgressBar({ value, label }: Props): import("react").JSX.Element;
export {};
