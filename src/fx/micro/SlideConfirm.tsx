import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";

import { classes } from "../motion.js";
import { Arrow, Check, Cross } from "./icons.js";
import { useAction } from "./useAction.js";

export type SlideConfirmProps = {
  /** Runs once the thumb reached the end. A returned promise is shown as busy, then done or failed. */
  onConfirm: () => unknown;
  label: string;
  doneLabel?: string;
  errorLabel?: string;
  tone?: "tint" | "danger";
  disabled?: boolean;
  className?: string;
};

/** Share of the track the thumb has to reach on release. */
const COMMIT = 0.9;
const KEY_STEP = 20;

/** Slide the thumb to the end to confirm; letting go earlier springs it back. Arrow keys work like on a slider. */
export function SlideConfirm({
  onConfirm,
  label,
  doneLabel = "Erledigt",
  errorLabel = "Fehlgeschlagen",
  tone = "tint",
  disabled,
  className,
}: SlideConfirmProps) {
  const [state, run] = useAction(onConfirm);
  const [at, setAt] = useState(0);
  const [dragging, setDragging] = useState(false);
  const grab = useRef<{ x: number; from: number; travel: number; sign: number } | null>(null);
  const idle = state === "idle" && !disabled;
  const shown = state === "idle" ? at : state === "error" ? 0 : 1;

  const commit = (): void => {
    setAt(0);
    run();
  };

  const down = (event: PointerEvent<HTMLDivElement>): void => {
    if (!idle || event.button > 0) return;
    const thumb = event.currentTarget;
    const track = thumb.parentElement!;
    const sign = getComputedStyle(track).direction === "rtl" ? -1 : 1;
    grab.current = { x: event.clientX, from: at, travel: Math.max(1, track.clientWidth - thumb.offsetWidth - 8), sign };
    thumb.setPointerCapture(event.pointerId);
    setDragging(true);
  };
  const position = (event: PointerEvent): number => {
    const { x, from, travel, sign } = grab.current!;
    return Math.min(1, Math.max(0, from + ((event.clientX - x) * sign) / travel));
  };
  const release = (value: number): void => {
    grab.current = null;
    setDragging(false);
    if (value >= COMMIT) commit();
    else setAt(0);
  };

  const key = (event: KeyboardEvent): void => {
    const step = event.key === "ArrowRight" || event.key === "ArrowUp" ? KEY_STEP : event.key === "ArrowLeft" || event.key === "ArrowDown" ? -KEY_STEP : 0;
    if (!step && event.key !== "Home" && event.key !== "Escape") return;
    event.preventDefault();
    if (!idle) return;
    const next = step ? Math.min(100, Math.max(0, Math.round(at * 100) + step)) : 0;
    if (next === 100) commit();
    else setAt(next / 100);
  };

  const text = state === "done" ? doneLabel : state === "error" ? errorLabel : label;
  return (
    <div
      className={classes("fx-confirm", className)}
      data-state={state}
      data-tone={tone}
      data-dragging={dragging || undefined}
      data-disabled={disabled || undefined}
      style={{ "--fx-at": shown } as CSSProperties}
    >
      <span className="fx-confirm-fill" aria-hidden="true" />
      <span className="fx-confirm-label" role="status">
        {text}
      </span>
      <div
        className="fx-confirm-thumb"
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(shown * 100)}
        aria-disabled={!idle}
        aria-busy={state === "busy"}
        onPointerDown={down}
        onPointerMove={(event) => grab.current && setAt(position(event))}
        onPointerUp={(event) => grab.current && release(position(event))}
        onPointerCancel={() => grab.current && release(0)}
        onKeyDown={key}
      >
        {state === "busy" ? <span className="fx-ring" /> : state === "done" ? <Check /> : state === "error" ? <Cross /> : <Arrow />}
      </div>
    </div>
  );
}
