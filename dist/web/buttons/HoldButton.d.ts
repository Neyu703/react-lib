import { type ReactNode } from "react";
export type HoldButtonProps = {
    /** Runs once the button was held long enough, or after the confirm button of the click alternative. */
    onConfirm: () => void;
    children: ReactNode;
    durationMs?: number;
    disabled?: boolean;
    className?: string;
    /** Tooltip and description: how the button works. */
    hint?: string;
    /** Text of the second button a short click or tap reveals. */
    confirmLabel?: string;
};
/** How long the click alternative waits before it disarms itself. */
export declare const HOLD_ARMED_MS = 4000;
/** A button that only acts when held; it fills meanwhile and letting go cancels. For consequential actions.
 *  Who cannot hold clicks once and then presses the separate confirm button, so a double click never passes. */
export declare function HoldButton({ onConfirm, children, durationMs, disabled, className, hint, confirmLabel, }: HoldButtonProps): import("react").JSX.Element;
