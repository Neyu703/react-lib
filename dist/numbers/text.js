/** Writes a number, e.g. `numberText(1234.5)` → „1.234,5“. */
export function numberText(value, { format, locale = "de-DE" } = {}) {
    return new Intl.NumberFormat(locale, format).format(value);
}
/** Minutes and seconds, e.g. 77 → „1:17“. Fractions are cut off, so a clock never runs ahead. */
export function clockText(seconds) {
    const whole = Math.max(0, Math.floor(seconds));
    return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
/** Remainder that is never negative. */
export const wrap = (value, size) => ((value % size) + size) % size;
export const classNames = (...names) => names.filter(Boolean).join(" ");
