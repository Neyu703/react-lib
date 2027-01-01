import type { KeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import type { StepperContract } from "../../shared/contracts.js";
import { LESS, MORE } from "../../shared/defaults.js";
import { useStepper } from "../../shared/useStepper.js";

export { STEPPER_DELAY_MS } from "../../shared/useStepper.js";
export type StepperProps = StepperContract & { className?: string };

/** Plus and minus around a value. A press counts at once, holding repeats and speeds up; letting go or sliding off stops.
 *  The value itself is a spinbutton: arrows, page keys, Home and End. */
export function Stepper({
  label,
  value,
  onChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  disabled,
  id,
  className,
  format = String,
  decreaseLabel = LESS,
  increaseLabel = MORE,
}: StepperProps) {
  const { set, move, repeat, stop } = useStepper({ value, onChange, min, max, step });

  const button = (direction: -1 | 1, name: string, atLimit: boolean) => (
    <button
      type="button"
      className="stepper-button"
      aria-label={name}
      title={name}
      // aria-disabled instead of disabled: the focus stays on the button when the limit is reached
      aria-disabled={atLimit || disabled || undefined}
      tabIndex={disabled ? -1 : 0}
      onPointerDown={(event: ReactPointerEvent<HTMLButtonElement>) => {
        if (disabled || event.button > 0) return;
        // touch captures the pointer by default, which would swallow pointerleave
        event.currentTarget.releasePointerCapture(event.pointerId);
        stop();
        if (move(direction)) repeat(direction);
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onBlur={stop}
      onContextMenu={(event) => event.preventDefault()}
      // keyboard and assistive technology click without a pointer (detail 0)
      onClick={(event) => {
        if (!disabled && event.detail === 0) move(direction);
      }}
    >
      <span aria-hidden="true">{direction < 0 ? "−" : "+"}</span>
    </button>
  );

  const onKeyDown = (event: KeyboardEvent): void => {
    const targets: Record<string, number> = {
      ArrowUp: value + step,
      ArrowDown: value - step,
      PageUp: value + step * 10,
      PageDown: value - step * 10,
      Home: min,
      End: max,
    };
    const target = targets[event.key];
    if (disabled || target === undefined || !Number.isFinite(target)) return;
    event.preventDefault();
    set(target);
  };

  return (
    <div id={id} className={["stepper", className ?? ""].filter(Boolean).join(" ")} data-disabled={disabled || undefined}>
      {button(-1, decreaseLabel, value <= min)}
      <span
        className="stepper-value"
        role="spinbutton"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={Number.isFinite(min) ? min : undefined}
        aria-valuemax={Number.isFinite(max) ? max : undefined}
        aria-valuetext={format(value)}
        aria-disabled={disabled || undefined}
        onKeyDown={onKeyDown}
      >
        {format(value)}
      </span>
      {button(1, increaseLabel, value >= max)}
    </div>
  );
}
