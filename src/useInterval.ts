import { useEffect, useRef, useState } from "react";

/**
 * Calls `callback` every `delayMs` milliseconds while `delayMs` is a number (`null` pauses). With `immediate` it also runs once at
 * the start. The newest `callback` is always used, so it need not be a stable function.
 */
export function useInterval(
  callback: () => void,
  delayMs: number | null,
  immediate = false,
): void {
  const latest = useRef(callback);
  latest.current = callback;
  useEffect(() => {
    if (delayMs === null) {
      return undefined;
    }
    if (immediate) {
      latest.current();
    }
    const timer = window.setInterval(() => latest.current(), delayMs);
    return () => window.clearInterval(timer);
  }, [delayMs, immediate]);
}

/** The current time in milliseconds, renewed every `intervalMs` while `active` (for run-time and countdown displays). */
export function useNow(active: boolean, intervalMs = 100): number {
  const [now, setNow] = useState(() => Date.now());
  useInterval(() => setNow(Date.now()), active ? intervalMs : null, true);
  return now;
}
