import { useEffect, useId, useState } from "react";

import { CopyButton } from "../../web/buttons/CopyButton.js";
import { classes } from "../motion.js";
import { Eye, EyeOff } from "./icons.js";

export type SecretFieldProps = {
  label: string;
  value: string;
  /** Without it the field is read only. */
  onChange?: (value: string) => void;
  /** Hides the value again after this long; 0 keeps it shown. */
  hideAfterMs?: number;
  copyable?: boolean;
  revealLabel?: string;
  disabled?: boolean;
  className?: string;
};

/** A password or key field: the eye reveals it with a light sweep, and it hides itself again. */
export function SecretField({
  label,
  value,
  onChange,
  hideAfterMs = 10000,
  copyable,
  revealLabel = "Anzeigen",
  disabled,
  className,
}: SecretFieldProps) {
  const id = useId();
  const [shown, setShown] = useState(false);
  /** Counts the switches, so the sweep restarts each time and does not play on load. */
  const [turn, setTurn] = useState(0);
  const visible = shown && !disabled;

  useEffect(() => {
    if (!shown || !hideAfterMs) return undefined;
    const timer = setTimeout(() => {
      setShown(false);
      setTurn((at) => at + 1);
    }, hideAfterMs);
    return () => clearTimeout(timer);
  }, [shown, hideAfterMs, value]);

  return (
    <div className={classes("fx-secret", className)} data-disabled={disabled || undefined}>
      <label htmlFor={id}>{label}</label>
      <div className="fx-secret-row">
        <div className="fx-secret-box">
          <input
            id={id}
            type={visible ? "text" : "password"}
            value={value}
            readOnly={!onChange}
            disabled={disabled}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => onChange?.(event.target.value)}
          />
          {turn > 0 ? <span className="fx-secret-sweep" key={turn} aria-hidden="true" /> : null}
          <button
            type="button"
            className="fx-secret-eye fx-plain"
            aria-label={revealLabel}
            aria-pressed={visible}
            title={revealLabel}
            disabled={disabled}
            onClick={() => {
              setShown(!shown);
              setTurn(turn + 1);
            }}
          >
            {visible ? <EyeOff /> : <Eye />}
          </button>
        </div>
        {copyable ? <CopyButton text={value} /> : null}
      </div>
    </div>
  );
}
