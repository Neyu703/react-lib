import { type ReactNode } from "react";
export type SwipeToastProps = {
    children: ReactNode;
    /** Runs once the toast has left: swiped away, closed or timed out. Remove it from your list then. */
    onDismiss: () => void;
    /** How long it stays; 0 keeps it until dismissed. Pointing at it or focusing it pauses the time. */
    durationMs?: number;
    tone?: "neutral" | "success" | "danger";
    closeLabel?: string;
    className?: string;
};
/** Time of the way out; the style uses the same. */
export declare const TOAST_LEAVE_MS = 220;
/** A toast you can flick away, with a bar that shows how long it still stays. */
export declare function SwipeToast({ children, onDismiss, durationMs, tone, closeLabel, className }: SwipeToastProps): import("react").JSX.Element;
