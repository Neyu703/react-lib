/**
 * Calls `callback` every `delayMs` milliseconds while `delayMs` is a number (`null` pauses). With `immediate` it also runs once at
 * the start. The newest `callback` is always used, so it need not be a stable function.
 */
export declare function useInterval(callback: () => void, delayMs: number | null, immediate?: boolean): void;
/** The current time in milliseconds, renewed every `intervalMs` while `active` (for run-time and countdown displays). */
export declare function useNow(active: boolean, intervalMs?: number): number;
