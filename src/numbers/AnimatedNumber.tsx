import { useLayoutEffect, useState } from "react";
import { Characters, type Direction, Swap } from "./characters.js";
import { clamp, classNames, numberText, type NumberTextProps } from "./text.js";
import { useChange } from "./useChange.js";
import { useTween } from "./useTween.js";

export type AnimatedNumberVariant =
  | "count"
  | "big"
  | "odometer"
  | "flip"
  | "slot"
  | "roll"
  | "scramble"
  | "blur"
  | "push"
  | "pop"
  | "retype"
  | "stagger";

type Props = NumberTextProps & {
  value: number;
  /** How the change is shown. */
  variant?: AnimatedNumberVariant;
  /** Starts here and moves to `value` when the number appears. */
  from?: number;
  /** Small text below the number, e.g. what is counted. */
  caption?: string;
  className?: string;
};

type Written = { live: number; text: string; write: (value: number) => string };

/** Counts through the values in between, `line` fills up meanwhile. */
function Counting({ live, write, line }: Written & { line: boolean }) {
  const shown = useTween(live);
  const { before = live } = useChange(live);
  const done = before === live ? 1 : 1 - Math.abs((live - shown) / (live - before));
  return (
    <>
      {write(shown)}
      {line && <span className="number-line" style={{ transform: `scaleX(${clamp(done, 0, 1)})` }} />}
    </>
  );
}

/** Digits flicker until they are settled one after the other from the left. */
function Scrambled({ text }: { text: string }) {
  const { run } = useChange(text);
  // Several changes in a row can leave it more than one run behind
  const progress = clamp(1 - (run - useTween(run)), 0, 1);
  return [...text].map((char, index) => {
    const open = progress < (index + 1) / text.length && char >= "0" && char <= "9";
    return (
      <span className={open ? "number-digit number-open" : "number-digit"} key={index}>
        {open ? Math.floor(progress * 97 + index * 7) % 10 : char}
      </span>
    );
  });
}

/** Deletes the old number up to the first difference and types the new one. */
function Retyped({ text }: { text: string }) {
  const { before = text, run } = useChange(text);
  const typing = clamp(1 - (run - useTween(run)), 0, 1);
  let same = 0;
  while (same < text.length && text[same] === before[same]) same += 1;
  const deleted = before.length - same;
  const step = Math.round(typing * (deleted + text.length - same));
  return (
    <>
      {step < deleted ? before.slice(0, before.length - step) : text.slice(0, same + step - deleted)}
      {typing < 1 && <span className="number-caret" />}
    </>
  );
}

function Visual({ variant, direction, ...written }: Written & { variant: AnimatedNumberVariant; direction: Direction }) {
  switch (variant) {
    case "count":
    case "big":
      return <Counting {...written} line={variant === "count"} />;
    case "scramble":
      return <Scrambled text={written.text} />;
    case "retype":
      return <Retyped text={written.text} />;
    case "blur":
    case "pop":
    case "push":
      return <Swap direction={direction}>{written.text}</Swap>;
    default:
      return <Characters text={written.text} direction={direction} variant={variant} />;
  }
}

/**
 * A number that shows its change. Everything is sized in `em`, so the font size around it sets the size. Screen readers
 * get the final value only, and with the animations switched off or reduced it simply changes.
 */
export function AnimatedNumber({ value, variant = "roll", from, caption, format, locale, className }: Props) {
  const [live, setLive] = useState(from ?? value);
  useLayoutEffect(() => setLive(value), [value]);
  const { before = live, run } = useChange(live);
  const direction = live < before ? -1 : 1;

  const settings = { format, locale };
  // Values in between keep the decimals of the final one, or the number would jump about
  const digits = new Intl.NumberFormat(locale, format).resolvedOptions();
  const decimals = Math.min(digits.maximumFractionDigits ?? 0, (String(value).split(".")[1] ?? "").length);
  const inBetween = { maximumFractionDigits: Math.max(decimals, digits.minimumFractionDigits ?? 0), ...format };
  const write = (each: number): string =>
    each === live ? numberText(live, settings) : numberText(each, { format: inBetween, locale });

  return (
    <span className={classNames("animated-number", `animated-number-${variant}`, className)}>
      <span className="visually-hidden">{[numberText(value, settings), caption].filter(Boolean).join(" ")}</span>
      <span className="number-visual" aria-hidden="true">
        <Visual variant={variant} direction={direction} live={live} text={numberText(live, settings)} write={write} />
      </span>
      {variant === "push" && run > 0 && (
        <span className="number-arrow" data-way={direction > 0 ? "up" : "down"} key={run} aria-hidden="true" />
      )}
      {caption && (
        <span className="number-caption" aria-hidden="true">
          {caption}
        </span>
      )}
    </span>
  );
}
