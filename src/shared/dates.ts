export const pad = (value: number): string => String(value).padStart(2, "0");

export const parseIso = (iso: string): Date => {
  const [year = 0, month = 1, day = 1] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
};

export const toIso = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const addDays = (iso: string, days: number): string => {
  const date = parseIso(iso);
  date.setDate(date.getDate() + days);
  return toIso(date);
};

export const mondayOf = (iso: string): string => addDays(iso, -((parseIso(iso).getDay() + 6) % 7));

/** ISO week ("2026-W47") of the date; the Thursday of the week decides the year. */
export const isoWeekOf = (iso: string): string => {
  const thursday = addDays(mondayOf(iso), 3);
  const year = thursday.slice(0, 4);
  const dayOfYear = Math.round(
    (parseIso(thursday).getTime() - parseIso(`${year}-01-01`).getTime()) / 86400000,
  );
  return `${year}-W${pad(Math.floor(dayOfYear / 7) + 1)}`;
};

/** Monday of the ISO week "2026-W47" (4 January is always in week 1). */
export const mondayOfIsoWeek = (value: string): string => {
  const [year, week = 1] = value.split("-W").map(Number);
  return addDays(mondayOf(`${year}-01-04`), (week - 1) * 7);
};

/** German month names, January first. */
export const MONTH_NAMES: readonly string[] = [
  "Januar", "Februar", "März", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Dezember",
];

/** German weekday names, indexed like `Date.getDay()` (0 = Sonntag). */
export const WEEKDAY_NAMES: readonly string[] = [
  "Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag",
];

/** Two-letter weekday labels, Monday first (the calendar's column order). */
export const WEEKDAY_SHORT: readonly string[] = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

/** `2026-11-05` as `05.11.2026`. */
export const formatDate = (iso: string): string => iso.split("-").reverse().join(".");

/** `2026-11-05` as `05.11.` (day and month, no year). */
export const formatShort = (iso: string): string => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;

/** The Monday of the week after the one that contains `iso`. */
export const nextMonday = (iso: string): string => addDays(mondayOf(iso), 7);

/** Whole weeks from `firstMonday` to `lastMonday` (both Mondays; negative if the order is reversed). */
export const weeksBetween = (firstMonday: string, lastMonday: string): number =>
  Math.round((parseIso(lastMonday).getTime() - parseIso(firstMonday).getTime()) / (7 * 86400000));

/** The first day of the month `deltaMonths` away from the month of `iso`. */
export const firstOfMonth = (iso: string, deltaMonths: number): string => {
  const date = parseIso(iso);
  return toIso(new Date(date.getFullYear(), date.getMonth() + deltaMonths, 1));
};

/** The first day of the quarter `deltaQuarters` away from the quarter of `iso`. */
export const firstOfQuarter = (iso: string, deltaQuarters: number): string => {
  const date = parseIso(iso);
  return toIso(new Date(date.getFullYear(), (Math.floor(date.getMonth() / 3) + deltaQuarters) * 3, 1));
};
