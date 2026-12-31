export type NumberFieldProps = {
    label: string;
    /** null while the field is empty or holds nothing valid. */
    value: number | null;
    /** Gets null as soon as the text is no valid number within the limits, so the app never keeps an outdated value. */
    onChange: (value: number | null) => void;
    min?: number;
    max?: number;
    /** Arrow keys change the value by this much. */
    step?: number;
    /** Shown behind the number, e.g. "kg". */
    unit?: string;
    /** Decimal separator of the shown number; typing takes comma and dot. */
    locale?: string;
    required?: boolean;
    disabled?: boolean;
    id?: string;
    className?: string;
    /** Messages below the field, shown once it was left. */
    texts?: {
        invalid: string;
        range: (min: number, max: number) => string;
        required: string;
    };
};
/**
 * "1.234,5", "1,5" and "1.5" as a number, else null. With a comma, dots separate thousands; a single dot alone is the
 * decimal separator.
 */
export declare function parseNumber(text: string): number | null;
/** A field to type a number in, with a unit and limits. Arrow up and down change it by `step`. */
export declare function NumberField({ label, value, onChange, min, max, step, unit, locale, required, disabled, id, className, texts, }: NumberFieldProps): import("react").JSX.Element;
