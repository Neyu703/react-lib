export interface ServerLifelineOptions {
    /** Event stream of the program. With it, every stream error starts a check and a reconnect counts as back; without it, the hook polls `ping`. */
    url?: string;
    /** Health check: resolves while the program answers, rejects otherwise. */
    ping: () => Promise<unknown>;
    /** Failed checks in a row before the program counts as gone. */
    failures: number;
    /** Time after `onLost` until the window closes itself; cancelled when the program comes back. Without it the hook never closes the window, the app decides. */
    closeDelayMs?: number;
    /** Polling interval in ms, used only without `url`. Default 2000. */
    intervalMs?: number;
    onLost?: () => void;
    onBack?: () => void;
}
/**
 * Watches whether the program behind the window is still there. After `failures` failed checks in a row it calls `onLost`
 * and, when `closeDelayMs` is given, closes the window after it; a later successful check calls `onBack` and cancels the close.
 * The handlers are read at call time, so an inline function does not restart the watch.
 */
export declare function useServerLifeline({ url, failures, closeDelayMs, intervalMs, ...options }: ServerLifelineOptions): void;
/** Tells the program that this window closes; `sendBeacon` still delivers while the page unloads. Returns false when the browser refused to queue the request. */
export declare function reportWindowClosed(url: string): boolean;
