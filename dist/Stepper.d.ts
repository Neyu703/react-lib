type Props = {
    value: number;
    onChange: (value: number) => void;
    /** Accessible name of the field. */
    label: string;
    id?: string;
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
    className?: string;
};
/**
 * A number field between a minus and a plus button. Typing reports on Enter or on leaving the field; what is no number
 * is dropped, what is out of range is moved to the nearest limit.
 */
export declare function Stepper({ value, onChange, label, id, min, max, step, disabled, className, }: Props): import("react").JSX.Element;
export {};
