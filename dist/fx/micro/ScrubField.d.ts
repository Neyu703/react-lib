export type ScrubFieldProps = {
    label: string;
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    /** Pixels of dragging per step. */
    sensitivity?: number;
    unit?: string;
    disabled?: boolean;
    className?: string;
};
/** A number field whose label is a handle: drag it sideways to change the value, or type and use the arrow keys. */
export declare function ScrubField({ label, value, onChange, min, max, step, sensitivity, unit, disabled, className, }: ScrubFieldProps): import("react").JSX.Element;
