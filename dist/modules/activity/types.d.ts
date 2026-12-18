/** A running task as the indicator shows it. `since` is `Date.now()` at the start, `slow` turns on after the sink's threshold. */
export interface ActivityTask {
    id: number;
    label: string;
    since: number;
    slow: boolean;
}
export interface ActivityTrackOptions {
    /** Marks the task as slow after this many ms; default 4000. */
    slowAfterMs?: number;
    /** Tasks that end before this many ms are never shown, so quick requests do not make the line flicker. Default 0 (show at once). */
    hideBelowMs?: number;
}
