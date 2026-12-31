export declare const pad: (value: number) => string;
export declare const parseIso: (iso: string) => Date;
export declare const toIso: (date: Date) => string;
export declare const addDays: (iso: string, days: number) => string;
export declare const mondayOf: (iso: string) => string;
/** ISO week ("2026-W47") of the date; the Thursday of the week decides the year. */
export declare const isoWeekOf: (iso: string) => string;
/** Monday of the ISO week "2026-W47" (4 January is always in week 1). */
export declare const mondayOfIsoWeek: (value: string) => string;
/** German month names, January first. */
export declare const MONTH_NAMES: readonly string[];
/** German weekday names, indexed like `Date.getDay()` (0 = Sonntag). */
export declare const WEEKDAY_NAMES: readonly string[];
/** Two-letter weekday labels, Monday first (the calendar's column order). */
export declare const WEEKDAY_SHORT: readonly string[];
/** `2026-11-05` as `05.11.2026`. */
export declare const formatDate: (iso: string) => string;
/** `2026-11-05` as `05.11.` (day and month, no year). */
export declare const formatShort: (iso: string) => string;
/** The Monday of the week after the one that contains `iso`. */
export declare const nextMonday: (iso: string) => string;
/** Whole weeks from `firstMonday` to `lastMonday` (both Mondays; negative if the order is reversed). */
export declare const weeksBetween: (firstMonday: string, lastMonday: string) => number;
/** The first day of the month `deltaMonths` away from the month of `iso`. */
export declare const firstOfMonth: (iso: string, deltaMonths: number) => string;
/** The first day of the quarter `deltaQuarters` away from the quarter of `iso`. */
export declare const firstOfQuarter: (iso: string, deltaQuarters: number) => string;
