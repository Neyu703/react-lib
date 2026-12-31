import { useEffect, useId, useState, type KeyboardEvent } from "react";

export type NumberFieldProps = {
  label: string;
  /** null while the field is empty or holds nothing valid. */
  value: number | null;
  /** Gets null as soon as the text is no valid number within the limits, so the app never keeps an outdated value. */
  onChange: (value: number | null) => void;
  min?: number;
  max?: number;
  /** Arrow keys change the value by this much. */
  step?: number;
  /** Shown behind the number, e.g. "kg". */
  unit?: string;
  /** Decimal separator of the shown number; typing takes comma and dot. */
  locale?: string;
  required?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
  /** Messages below the field, shown once it was left. */
  texts?: { invalid: string; range: (min: number, max: number) => string; required: string };
};

const TEXTS: NonNullable<NumberFieldProps["texts"]> = {
  invalid: "Bitte eine Zahl eingeben.",
  range: (min, max) =>
    max === Infinity ? `Mindestens ${min}.` : min === -Infinity ? `Höchstens ${max}.` : `Zwischen ${min} und ${max}.`,
  required: "Bitte ausfüllen.",
};

/**
 * "1.234,5", "1,5" and "1.5" as a number, else null. With a comma, dots separate thousands; a single dot alone is the
 * decimal separator.
 */
export function parseNumber(text: string): number | null {
  const bare = text.replace(/\s/g, "");
  if (/^[+-]?\d{1,3}(\.\d{3})+,\d*$/.test(bare)) return Number(bare.replaceAll(".", "").replace(",", "."));
  return /^[+-]?(\d+([.,]\d*)?|[.,]\d+)$/.test(bare) ? Number(bare.replace(",", ".")) : null;
}

/** A field to type a number in, with a unit and limits. Arrow up and down change it by `step`. */
export function NumberField({
  label,
  value,
  onChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  unit,
  locale = "de-DE",
  required,
  disabled,
  id,
  className,
  texts = TEXTS,
}: NumberFieldProps) {
  const own = useId();
  const field = id ?? own;
  const show = (number: number | null): string =>
    number === null ? "" : number.toLocaleString(locale, { useGrouping: false, maximumFractionDigits: 10 });
  const read = (raw: string): number | null => {
    const number = parseNumber(raw);
    return number !== null && number >= min && number <= max ? number : null;
  };

  const [text, setText] = useState(() => show(value));
  const [left, setLeft] = useState(false);

  // A value set by the app replaces the text; the echo of what was just typed does not ("1," stays "1,")
  useEffect(() => {
    if (value !== read(text)) setText(show(value));
  }, [value]);

  const problem = !text.trim()
    ? required
      ? texts.required
      : ""
    : parseNumber(text) === null
      ? texts.invalid
      : read(text) === null
        ? texts.range(min, max)
        : "";
  const message = left ? problem : "";

  const type = (raw: string): void => {
    setText(raw);
    const next = read(raw);
    if (next !== value) onChange(next);
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    const from = parseNumber(text) ?? 0;
    const next = Number((from + (event.key === "ArrowUp" ? step : -step)).toFixed(10));
    type(show(Math.min(max, Math.max(min, next))));
  };

  return (
    <div className={["number-field", className ?? ""].filter(Boolean).join(" ")}>
      <label htmlFor={field}>{label}</label>
      <span className="number-field-box" data-invalid={message ? true : undefined}>
        <input
          id={field}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={text}
          required={required}
          disabled={disabled}
          aria-invalid={message ? true : undefined}
          aria-describedby={`${own}-unit ${own}-error`}
          onChange={(event) => type(event.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => {
            setLeft(true);
            const number = read(text);
            if (number !== null) setText(show(number));
          }}
        />
        <span id={`${own}-unit`} className="number-field-unit">
          {unit}
        </span>
      </span>
      <span id={`${own}-error`} className="number-field-error" role="alert">
        {message}
      </span>
    </div>
  );
}
