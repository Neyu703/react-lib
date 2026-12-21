import { useSyncExternalStore } from "react";
import { DARK_QUERY } from "./paint.js";

/** Calls `notify` whenever the operating system switches between light and dark; returns the unsubscribe function. */
export const subscribeToSystemTheme = (notify: () => void): (() => void) => {
  const query = window.matchMedia(DARK_QUERY);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};

/** True while the operating system prefers dark; re-renders when it changes (the effective mode of "auto" follows it). */
export const useSystemDark = (): boolean =>
  useSyncExternalStore(subscribeToSystemTheme, () => window.matchMedia(DARK_QUERY).matches);
