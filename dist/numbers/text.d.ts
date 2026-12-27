/** How a number is written: options of `Intl.NumberFormat` and its locale (German by default, like the lib's texts). */
export type NumberTextProps = {
    format?: Intl.NumberFormatOptions;
    locale?: string;
};
/** Writes a number, e.g. `numberText(1234.5)` → „1.234,5“. */
export declare function numberText(value: number, { format, locale }?: NumberTextProps): string;
/** Minutes and seconds, e.g. 77 → „1:17“. Fractions are cut off, so a clock never runs ahead. */
export declare function clockText(seconds: number): string;
export declare const clamp: (value: number, min: number, max: number) => number;
/** Remainder that is never negative. */
export declare const wrap: (value: number, size: number) => number;
export declare const classNames: (...names: (string | false | undefined)[]) => string;
