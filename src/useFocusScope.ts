import { useEffect, type RefObject } from "react";

/**
 * Moves the focus into a popup when it mounts (to `initial()`, else to the popup itself) and gives it back to the element that had it
 * before when the popup unmounts, unless the user has put the focus somewhere else meanwhile.
 */
export function useFocusScope(
  scope: RefObject<HTMLElement | null>,
  initial?: () => HTMLElement | null | undefined,
): void {
  useEffect(() => {
    const opener = document.activeElement;
    (initial?.() ?? scope.current)?.focus({ preventScroll: true });
    return () => {
      const current = document.activeElement;
      const focusLost = !current || current === document.body || scope.current?.contains(current);
      if (focusLost && opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
    // runs once per mount: the popup is mounted only while it is open
  }, []);
}
