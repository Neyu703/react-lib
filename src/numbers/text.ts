/** How a number is written: options of `Intl.NumberFormat` and its locale (German by default, like the lib's texts). */
export type NumberTextProps = {
  format?: Intl.NumberFormatOptions;
  locale?: string;
};

/** Writes a number, e.g. `numberText(1234.5)` → „1.234,5“. */
export function numberText(value: number, { format, locale = "de-DE" }: NumberTextProps = {}): string {
  return new Intl.NumberFormat(locale, format).format(value);
}

/** Minutes and seconds, e.g. 77 → „1:17“. Fractions are cut off, so a clock never runs ahead. */
export function clockText(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

export const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

/** Remainder that is never negative. */
export const wrap = (value: number, size: number): number => ((value % size) + size) % size;

export const classNames = (...names: (string | false | undefined)[]): string => names.filter(Boolean).join(" ");
