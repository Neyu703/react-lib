import { useEffect, useRef } from "react";

/** Calls `callback` every `ms` milliseconds; `null` pauses it. The latest callback is always used. */
export function useInterval(callback: () => void, ms: number | null): void {
  const latest = useRef(callback);
  latest.current = callback;

  useEffect(() => {
    if (ms === null) return;
    const id = setInterval(() => latest.current(), ms);
    return () => clearInterval(id);
  }, [ms]);
}
