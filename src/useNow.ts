import { useState } from "react";
import { useInterval } from "./useInterval.js";

/** The current time in milliseconds, refreshed every `ms`; `null` freezes it at the value of the first render. */
export function useNow(ms: number | null): number {
  const [now, setNow] = useState(() => Date.now());
  useInterval(() => setNow(Date.now()), ms);
  return now;
}
