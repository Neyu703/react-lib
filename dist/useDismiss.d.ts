import { type RefObject } from "react";
/** While `open`: a pointer press outside the popover and its anchor, or Escape, calls `close` (Escape stops there, so a surrounding dialog stays open). */
export declare function useDismiss(open: boolean, close: () => void, anchorRef: RefObject<HTMLElement | null>, popoverRef: RefObject<HTMLElement | null>, 
/** Runs after `close` for Escape only, e.g. to give the focus back to the anchor. */
onEscape?: () => void): void;
