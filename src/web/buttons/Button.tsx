import type { ComponentPropsWithRef, CSSProperties, MouseEvent } from "react";

import type { ButtonContract, ButtonSize, ButtonVariant } from "../../shared/contracts.js";
import { clampPercent } from "../../shared/defaults.js";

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

/** A loading button must neither call its handler nor submit a form. */
const swallow = (event: MouseEvent): void => event.preventDefault();

/** A text button. `primary` for the main action, `danger` (solid) or `danger-outline` for destructive ones, `plain` for text without a surface; `aria-pressed` makes it a toggle; `type` defaults to "button". */
export function Button({
  variant = "secondary",
  size = "normal",
  badge,
  loading,
  done,
  doneLabel = "Fertig",
  progress,
  onCancel,
  cancelLabel = "Abbrechen",
  className,
  type = "button",
  style,
  children,
  ...rest
}: Props) {
  const running = progress !== undefined;
  const percent = running ? Math.round(clampPercent(progress * 100)) : 0;
  const cancellable = running && onCancel !== undefined;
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
        cancellable ? "button-cancellable" : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={running ? ({ ...style, "--button-progress": `${percent}%` } as CSSProperties) : style}
      {...rest}
      {...(loading || (running && !cancellable) ? { "aria-busy": true, "aria-disabled": true, onClick: swallow } : {})}
      {...(cancellable
        ? {
            "aria-busy": true,
            // no submit: the second click only stops the job
            onClick: (event: MouseEvent) => {
              event.preventDefault();
              onCancel();
            },
          }
        : {})}
    >
      {onCancel === undefined ? (
        children
      ) : (
        // both texts share one cell, so the button is always as wide as the longer one
        <span className="button-swap">
          <span>{children}</span>
          <span>{cancelLabel}</span>
        </span>
      )}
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
