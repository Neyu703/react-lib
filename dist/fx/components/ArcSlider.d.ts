export type ArcSliderProps = {
    /** Accessible name. */
    label: string;
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
    format?: (value: number) => string;
    className?: string;
};
/** A value on a curved track with the number in the middle. */
export declare function ArcSlider({ label, value, onChange, min, max, step, disabled, format, className }: ArcSliderProps): import("react").JSX.Element;
