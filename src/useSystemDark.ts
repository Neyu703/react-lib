import { useSyncExternalStore } from "react";

const DARK_QUERY = "(prefers-color-scheme: dark)";

/** Calls `notify` whenever the system switches between light and dark; returns the unsubscribe function. */
export function subscribeToSystemDark(notify: () => void): () => void {
  const query = window.matchMedia(DARK_QUERY);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

/** True while the operating system prefers dark; re-renders when that changes. */
export function useSystemDark(): boolean {
  return useSyncExternalStore(
    subscribeToSystemDark,
    () => window.matchMedia(DARK_QUERY).matches,
  );
}
