export type SliderProps = {
    /** Visible name, also the accessible one. */
    label: string;
    /** One number for a single thumb, a pair for a range with two thumbs. */
    value: number | [number, number];
    onChange: (value: number | [number, number]) => void;
    min?: number;
    max?: number;
    step?: number;
    format?: (value: number) => string;
    /** Names of the two thumbs of a range, appended to the label. */
    thumbLabels?: [string, string];
    disabled?: boolean;
    className?: string;
};
/** A slider with one or two thumbs whose bars swell around them. Native range inputs, so keys and touch just work. */
export declare function Slider({ label, value, onChange, min, max, step, format, thumbLabels, disabled, className, }: SliderProps): import("react").JSX.Element;
