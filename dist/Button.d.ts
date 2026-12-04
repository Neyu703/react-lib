import type { ButtonHTMLAttributes } from "react";
export type ButtonVariant = "primary" | "secondary" | "danger" | "danger-outline";
export type ButtonSize = "small" | "normal" | "big";
/** `attention`: the button has work to do (warning outline, pulsing dot); `ready`: it can be pressed right away (green dot). */
export type ButtonBadge = "attention" | "ready";
type Props = {
    variant?: ButtonVariant;
    size?: ButtonSize;
    badge?: ButtonBadge;
} & ButtonHTMLAttributes<HTMLButtonElement>;
/** A text button. `primary` for the main action, `danger` (solid) or `danger-outline` for destructive ones; `aria-pressed` makes it a toggle; `type` defaults to "button". */
export declare function Button({ variant, size, badge, className, type, ...rest }: Props): import("react").JSX.Element;
export {};
