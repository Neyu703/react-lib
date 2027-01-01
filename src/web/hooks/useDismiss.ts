import { useEffect, type RefObject } from "react";

/** While `open`: a pointer press outside the popover and its anchor, or Escape, calls `close` (Escape stops there, so a surrounding dialog stays open). */
export function useDismiss(
  open: boolean,
  close: () => void,
  anchorRef: RefObject<HTMLElement | null>,
  popoverRef: RefObject<HTMLElement | null>,
  /** Runs after `close` for Escape only, e.g. to give the focus back to the anchor. */
  onEscape?: () => void,
): void {
  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event: Event): void => {
      if (
        !popoverRef.current?.contains(event.target as Node) &&
        !anchorRef.current?.contains(event.target as Node)
      )
        close();
    };
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        event.preventDefault(); // a native modal <dialog> would close despite stopPropagation
        event.stopPropagation();
        close();
        onEscape?.();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [open, close, anchorRef, popoverRef, onEscape]);
}
