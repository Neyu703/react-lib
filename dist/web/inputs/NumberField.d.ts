import type { NumberFieldContract } from "../../shared/contracts.js";
export { parseNumber } from "../../shared/number.js";
export type NumberFieldProps = NumberFieldContract & {
    /** Arrow keys change the value by this much. */
    step?: number;
    className?: string;
};
/** A field to type a number in, with a unit and limits. Arrow up and down change it by `step`. */
export declare function NumberField({ label, value, onChange, min, max, step, unit, locale, required, disabled, id, className, texts, }: NumberFieldProps): import("react").JSX.Element;
