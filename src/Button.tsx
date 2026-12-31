import type { ComponentPropsWithRef, CSSProperties, MouseEvent } from "react";

export type ButtonVariant = "primary" | "secondary" | "danger" | "danger-outline";
export type ButtonSize = "small" | "normal" | "big";
/** `attention`: the button has work to do (warning outline, pulsing dot); `ready`: it can be pressed right away (green dot). */
export type ButtonBadge = "attention" | "ready";

type Props = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  badge?: ButtonBadge;
  /** Shows a spinner over the label and swallows clicks (no submit); the button keeps its width and stays focusable. */
  loading?: boolean;
  /** Set it only after real success: a check replaces the label (same width) and `doneLabel` is announced. */
  done?: boolean;
  doneLabel?: string;
  /** 0 to 1: the button fills from the left while a measurable job runs; it swallows clicks like `loading`. */
  progress?: number;
} & ComponentPropsWithRef<"button">;

/** A loading button must neither call its handler nor submit a form. */
const swallow = (event: MouseEvent): void => event.preventDefault();

/** A text button. `primary` for the main action, `danger` (solid) or `danger-outline` for destructive ones; `aria-pressed` makes it a toggle; `type` defaults to "button". */
export function Button({
  variant = "secondary",
  size = "normal",
  badge,
  loading,
  done,
  doneLabel = "Fertig",
  progress,
  className,
  type = "button",
  style,
  children,
  ...rest
}: Props) {
  const running = progress !== undefined;
  const percent = running ? Math.round(Math.min(1, Math.max(0, progress)) * 100) : 0;
  const button = (
    <button
      type={type}
      className={[
        "button",
        `button-${variant}`,
        size === "normal" ? "" : `button-${size}`,
        badge ? `button-${badge}` : "",
        loading ? "button-loading" : "",
        done ? "button-done" : "",
        running ? "button-progress" : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={running ? ({ ...style, "--button-progress": `${percent}%` } as CSSProperties) : style}
      {...rest}
      {...(loading || running ? { "aria-busy": true, "aria-disabled": true, onClick: swallow } : {})}
    >
      {children}
    </button>
  );
  if (done === undefined && !running) return button;
  // Beside the button, so neither text becomes part of its name. Both are out of the layout (.visually-hidden).
  return (
    <>
      {button}
      {running ? <progress className="visually-hidden" max={100} value={percent} aria-label={doneLabel} /> : null}
      <span className="visually-hidden" role="status">
        {done ? doneLabel : ""}
      </span>
    </>
  );
}
