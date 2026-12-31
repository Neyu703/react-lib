import { useState, type CSSProperties } from "react";

import { classes } from "../motion.js";

export type CodeInputProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Runs when the last slot gets filled. */
  onComplete?: (value: string) => void;
  length?: number;
  /** digits (default) or letters and digits, shown in capitals. */
  kind?: "digits" | "letters";
  /** Shakes the slots and marks them; say why in your own text. */
  invalid?: boolean;
  disabled?: boolean;
  className?: string;
};

/** One-time code in separate slots. It is a single input underneath, so paste, autofill and screen readers work. */
export function CodeInput({
  label,
  value,
  onChange,
  onComplete,
  length = 6,
  kind = "digits",
  invalid,
  disabled,
  className,
}: CodeInputProps) {
  const [focused, setFocused] = useState(false);
  const clean = (text: string): string =>
    (kind === "digits" ? text.replace(/\D/g, "") : text.replace(/[^\p{L}\p{N}]/gu, "").toUpperCase()).slice(0, length);

  return (
    <div
      className={classes("fx-code", className)}
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
      data-complete={value.length === length || undefined}
      style={{ "--fx-slots": length } as CSSProperties}
    >
      <input
        aria-label={label}
        aria-invalid={invalid || undefined}
        autoComplete="one-time-code"
        inputMode={kind === "digits" ? "numeric" : "text"}
        spellCheck={false}
        value={value}
        disabled={disabled}
        onChange={(event) => {
          const next = clean(event.target.value);
          if (next === value) return;
          onChange(next);
          if (next.length === length) onComplete?.(next);
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        // typing always continues at the end
        onSelect={(event) => event.currentTarget.setSelectionRange(value.length, value.length)}
      />
      {Array.from({ length }, (_, at) => (
        <span
          key={at}
          className="fx-code-slot"
          aria-hidden="true"
          data-active={(focused && at === Math.min(value.length, length - 1)) || undefined}
          style={{ "--fx-at": at } as CSSProperties}
        >
          {value[at] ? <b key={value[at]}>{value[at]}</b> : null}
        </span>
      ))}
    </div>
  );
}
