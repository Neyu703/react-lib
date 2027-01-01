import { useEffect, useState } from "react";

import type { NumberFieldContract, NumberFieldTexts } from "./contracts.js";

const TEXTS: NumberFieldTexts = {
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

type NumberTextOptions = Pick<NumberFieldContract, "value" | "onChange" | "required" | "texts"> & {
  min: number;
  max: number;
  locale: string;
};

export interface NumberText {
  /** What stands in the field. */
  text: string;
  /** What is wrong with it, once the field was left; else empty. */
  message: string;
  show: (number: number | null) => string;
  type: (raw: string) => void;
  /** Call it when the field loses the focus. */
  leave: () => void;
}

/** The text of a number field and what is wrong with it, on both platforms. */
export function useNumberText({ value, onChange, min, max, locale, required, texts = TEXTS }: NumberTextOptions): NumberText {
  const show = (number: number | null): string =>
    number === null ? "" : number.toLocaleString(locale, { useGrouping: false, maximumFractionDigits: 10 });
  const read = (raw: string): number | null => {
    const number = parseNumber(raw);
    return number !== null && number >= min && number <= max ? number : null;
  };

  const [text, setText] = useState(() => show(value));
  const [wasLeft, setWasLeft] = useState(false);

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

  return {
    text,
    message: wasLeft ? problem : "",
    show,
    type: (raw) => {
      setText(raw);
      const next = read(raw);
      if (next !== value) onChange(next);
    },
    leave: () => {
      setWasLeft(true);
      const number = read(text);
      if (number !== null) setText(show(number));
    },
  };
}
