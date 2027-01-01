import type { ComponentPropsWithRef } from "react";
import type { ButtonContract, ButtonSize, ButtonVariant } from "../../shared/contracts.js";
export type { ButtonSize, ButtonVariant };
/** `attention`: the button has work to do (warning outline, pulsing dot); `ready`: it can be pressed right away (green dot). */
export type ButtonBadge = "attention" | "ready";
type Props = Pick<ButtonContract, "variant" | "size" | "loading"> & {
    badge?: ButtonBadge;
    /** Shows a spinner over the label and swallows clicks (no submit); the button keeps its width and stays focusable. */
    loading?: ButtonContract["loading"];
    /** Set it only after real success: a check replaces the label (same width) and `doneLabel` is announced. */
    done?: boolean;
    doneLabel?: string;
    /** 0 to 1: the button fills from the left while a measurable job runs; it swallows clicks like `loading`. */
    progress?: number;
    /** With it, a click while `progress` runs cancels the job instead of being swallowed, and the label says so. */
    onCancel?: () => void;
    cancelLabel?: string;
} & ComponentPropsWithRef<"button">;
/** A text button. `primary` for the main action, `danger` (solid) or `danger-outline` for destructive ones, `plain` for text without a surface; `aria-pressed` makes it a toggle; `type` defaults to "button". */
export declare function Button({ variant, size, badge, loading, done, doneLabel, progress, onCancel, cancelLabel, className, type, style, children, ...rest }: Props): import("react").JSX.Element;
