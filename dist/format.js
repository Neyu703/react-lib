/** Milliseconds as "850 ms" below a second, else as "1.5 s" (dot decimal, as the job views always showed). */
export const formatDuration = (ms) => ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(1)} s`;
export const GERMAN_DURATION_UNITS = { day: "d", hour: "h", minute: "min", second: "s" };
/**
 * Seconds as "2 d 3 h 4 min 5 s". Starts at the first unit that is not zero and always ends with
 * seconds; negative and fractional input is clamped and floored first.
 */
export function durationText(seconds, units = GERMAN_DURATION_UNITS) {
    const total = Math.max(0, Math.floor(seconds));
    const days = Math.floor(total / 86400);
    const hours = Math.floor((total % 86400) / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const parts = [];
    if (days)
        parts.push(`${days} ${units.day}`);
    if (days || hours)
        parts.push(`${hours} ${units.hour}`);
    if (days || hours || minutes)
        parts.push(`${minutes} ${units.minute}`);
    parts.push(`${total % 60} ${units.second}`);
    return parts.join(" ");
}
