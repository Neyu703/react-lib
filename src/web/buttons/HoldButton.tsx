import { type CSSProperties, type ReactNode, useCallback, useEffect, useRef, useState } from "react";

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
export const HOLD_ARMED_MS = 4000;

/** A button that only acts when held; it fills meanwhile and letting go cancels. For consequential actions.
 *  Who cannot hold clicks once and then presses the separate confirm button, so a double click never passes. */
export function HoldButton({
  onConfirm,
  children,
  durationMs = 1200,
  disabled,
  className,
  hint = "Gedrückt halten zum Bestätigen",
  confirmLabel = "Bestätigen",
}: HoldButtonProps) {
  const [holding, setHolding] = useState(false);
  const [armed, setArmed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** Set by a completed hold, so the click that follows the release does not arm the alternative. */
  const completed = useRef(false);

  const release = useCallback((): void => {
    clearTimeout(timer.current);
    setHolding(false);
  }, []);
  useEffect(() => release, [release]);

  useEffect(() => {
    if (!armed) return undefined;
    const timeout = setTimeout(() => setArmed(false), HOLD_ARMED_MS);
    return () => clearTimeout(timeout);
  }, [armed]);

  const hold = (): void => {
    if (disabled) return;
    release();
    completed.current = false;
    setHolding(true);
    timer.current = setTimeout(() => {
      completed.current = true;
      setHolding(false);
      setArmed(false);
      onConfirm();
    }, durationMs);
  };

  const isKey = (key: string): boolean => key === " " || key === "Enter";

  return (
    <span
      className={["hold", className ?? ""].filter(Boolean).join(" ")}
      onKeyDown={(event) => {
        if (event.key === "Escape" && armed) {
          event.preventDefault();
          event.stopPropagation();
          setArmed(false);
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setArmed(false);
      }}
    >
      <button
        type="button"
        className="button button-danger-outline hold-button"
        data-holding={holding || undefined}
        style={{ "--hold-duration": `${durationMs}ms` } as CSSProperties}
        title={hint}
        aria-description={hint}
        disabled={disabled}
        onPointerDown={(event) => {
          if (event.button > 0) return;
          event.currentTarget.releasePointerCapture(event.pointerId);
          hold();
        }}
        onPointerUp={release}
        onPointerLeave={release}
        onPointerCancel={release}
        onBlur={release}
        onContextMenu={(event) => event.preventDefault()}
        onKeyDown={(event) => {
          if (!isKey(event.key)) return;
          event.preventDefault(); // no native click: a short press arms on keyup
          if (!event.repeat) hold();
        }}
        onKeyUp={(event) => {
          if (!isKey(event.key)) return;
          event.preventDefault();
          release();
          if (!completed.current) setArmed(true);
          completed.current = false;
        }}
        onClick={() => {
          if (!completed.current) setArmed(true);
          completed.current = false;
        }}
      >
        {children}
      </button>
      {armed ? (
        <button
          type="button"
          className="button button-danger hold-confirm"
          onClick={() => {
            setArmed(false);
            onConfirm();
          }}
        >
          {confirmLabel}
        </button>
      ) : null}
    </span>
  );
}
