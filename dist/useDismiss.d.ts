import { type RefObject } from "react";
/** While `open`: a pointer press outside the popover and its anchor, or Escape, calls `close` (Escape stops there, so a surrounding dialog stays open). */
export declare function useDismiss(open: boolean, close: () => void, anchorRef: RefObject<HTMLElement | null>, popoverRef: RefObject<HTMLElement | null>): void;
