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
export function Button({
  variant = "secondary",
  size = "normal",
  badge,
  className,
  type = "button",
  ...rest
}: Props) {
  return (
    <button
      type={type}
      className={[
        "button",
        `button-${variant}`,
        size === "normal" ? "" : `button-${size}`,
        badge ? `button-${badge}` : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    />
  );
}
