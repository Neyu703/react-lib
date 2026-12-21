/** Milliseconds as "850 ms" below a second, else as "1.5 s" (dot decimal, as the job views always showed). */
export declare const formatDuration: (ms: number) => string;
/** Unit words for `durationText`; an app passes its own language. */
export interface DurationUnits {
    day: string;
    hour: string;
    minute: string;
    second: string;
}
export declare const GERMAN_DURATION_UNITS: DurationUnits;
/**
 * Seconds as "2 d 3 h 4 min 5 s". Starts at the first unit that is not zero and always ends with
 * seconds; negative and fractional input is clamped and floored first.
 */
export declare function durationText(seconds: number, units?: DurationUnits): string;
