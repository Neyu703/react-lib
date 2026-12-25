import { useEffect } from "react";
/** While `open`: a pointer press outside the popover and its anchor, or Escape, calls `close` (Escape stops there, so a surrounding dialog stays open). */
export function useDismiss(open, close, anchorRef, popoverRef) {
    useEffect(() => {
        if (!open)
            return undefined;
        const onPointerDown = (event) => {
            if (!popoverRef.current?.contains(event.target) &&
                !anchorRef.current?.contains(event.target))
                close();
        };
        const onKey = (event) => {
            if (event.key === "Escape") {
                event.preventDefault(); // a native modal <dialog> would close despite stopPropagation
                event.stopPropagation();
                close();
            }
        };
        document.addEventListener("pointerdown", onPointerDown);
        document.addEventListener("keydown", onKey, true);
        return () => {
            document.removeEventListener("pointerdown", onPointerDown);
            document.removeEventListener("keydown", onKey, true);
        };
    }, [open, close, anchorRef, popoverRef]);
}
