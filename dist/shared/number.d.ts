import type { NumberFieldContract } from "./contracts.js";
/**
 * "1.234,5", "1,5" and "1.5" as a number, else null. With a comma, dots separate thousands; a single dot alone is the
 * decimal separator.
 */
export declare function parseNumber(text: string): number | null;
type NumberTextOptions = Pick<NumberFieldContract, "value" | "onChange" | "required" | "texts"> & {
    min: number;
    max: number;
    locale: string;
};
export interface NumberText {
    /** What stands in the field. */
    text: string;
    /** What is wrong with it, once the field was left; else empty. */
    message: string;
    show: (number: number | null) => string;
    type: (raw: string) => void;
    /** Call it when the field loses the focus. */
    leave: () => void;
}
/** The text of a number field and what is wrong with it, on both platforms. */
export declare function useNumberText({ value, onChange, min, max, locale, required, texts }: NumberTextOptions): NumberText;
export {};
