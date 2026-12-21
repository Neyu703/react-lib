import { useEffect, useRef } from "react";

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
export function useServerLifeline({
  url,
  failures,
  closeDelayMs,
  intervalMs = 2000,
  ...options
}: ServerLifelineOptions): void {
  const latest = useRef({ ping: options.ping, onLost: options.onLost, onBack: options.onBack });
  latest.current = { ping: options.ping, onLost: options.onLost, onBack: options.onBack };
  useEffect(() => {
    let failedChecks = 0;
    let lost = false;
    let closeTimer: number | undefined;
    const markBack = (): void => {
      failedChecks = 0;
      if (!lost) return;
      lost = false;
      window.clearTimeout(closeTimer);
      latest.current.onBack?.();
    };
    const check = async (): Promise<void> => {
      try {
        await latest.current.ping();
        markBack();
      } catch {
        failedChecks += 1;
        if (failedChecks < failures || lost) return;
        lost = true;
        latest.current.onLost?.();
        if (closeDelayMs !== undefined) closeTimer = window.setTimeout(() => window.close(), closeDelayMs);
      }
    };
    if (url === undefined) {
      const timer = window.setInterval(() => {
        void check();
      }, intervalMs);
      return () => {
        window.clearInterval(timer);
        window.clearTimeout(closeTimer);
      };
    }
    const events = new EventSource(url);
    events.onopen = markBack;
    events.onerror = () => {
      void check();
    };
    return () => {
      events.close();
      window.clearTimeout(closeTimer);
    };
  }, [url, failures, closeDelayMs, intervalMs]);
}

/** Tells the program that this window closes; `sendBeacon` still delivers while the page unloads. Returns false when the browser refused to queue the request. */
export function reportWindowClosed(url: string): boolean {
  return navigator.sendBeacon(url);
}
