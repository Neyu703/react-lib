import type { ReactNode } from "react";
import { AnimatedNumber } from "./AnimatedNumber.js";
import { clamp, classNames, numberText, type NumberTextProps } from "./text.js";
import { useChange } from "./useChange.js";

type PriceDropProps = {
  /** The former price, struck through. */
  before: number;
  value: number;
  currency?: string;
  locale?: string;
  className?: string;
};

/** A reduced price next to the former one. Without a reduction only the price is shown. */
export function PriceDrop({ before, value, currency = "EUR", locale, className }: PriceDropProps) {
  const format: Intl.NumberFormatOptions = { style: "currency", currency };
  const reduced = value < before;
  return (
    <span className={classNames("price-drop", className)}>
      {reduced && (
        <del key={before}>
          <span className="visually-hidden">Vorher </span>
          {numberText(before, { format, locale })}
        </del>
      )}
      <span className={reduced ? "price-drop-now" : undefined}>
        {reduced && <span className="visually-hidden">Jetzt </span>}
        <AnimatedNumber value={value} format={format} locale={locale} />
      </span>
    </span>
  );
}

type DeltaBadgeProps = NumberTextProps & {
  value: number;
  /** Change as a share: 0.12 is 12 % more. */
  delta: number;
  /** Which way is good news; costs and errors are better `down`. */
  good?: "up" | "down";
  className?: string;
};

/** A key figure with its change below. Arrow and sign carry the direction, the colour only judges it. */
export function DeltaBadge({ value, delta, good = "up", format, locale, className }: DeltaBadgeProps) {
  const way = delta > 0 ? "up" : delta < 0 ? "down" : "same";
  const tone = way === "same" ? "neutral" : way === good ? "ok" : "fail";
  const change = numberText(delta, {
    format: { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" },
    locale,
  });
  return (
    <span className={classNames("delta-badge", className)}>
      <AnimatedNumber value={value} variant="count" format={format} locale={locale} />
      <span className="delta-badge-change" data-tone={tone} key={change}>
        {way !== "same" && <span className="number-arrow" data-way={way} aria-hidden="true" />}
        {change}
      </span>
    </span>
  );
}

const STAR = "M8 1.2l2.1 4.3 4.7.7-3.4 3.3.8 4.7L8 12l-4.2 2.2.8-4.7L1.2 6.2l4.7-.7z";

const Stars = ({ count }: { count: number }) => (
  <svg viewBox={`0 0 ${count * 16} 16`} aria-hidden="true">
    {Array.from({ length: count }, (_, index) => (
      <path key={index} d={STAR} transform={`translate(${index * 16} 0)`} />
    ))}
  </svg>
);

type RatingProps = {
  value: number;
  /** Number of stars. */
  max?: number;
  /** Accessible name in front of „3,2 von 5“. */
  label?: string;
  locale?: string;
  className?: string;
};

/** An average rating as a number and stars, which fill up to the exact share. Shows only, it takes no input. */
export function Rating({ value, max = 5, label = "Bewertung", locale, className }: RatingProps) {
  const format: Intl.NumberFormatOptions = { minimumFractionDigits: 1, maximumFractionDigits: 1 };
  return (
    <span
      className={classNames("rating", className)}
      role="img"
      aria-label={`${label}: ${numberText(value, { format, locale })} von ${max}`}
    >
      <AnimatedNumber value={value} variant="count" format={format} locale={locale} />
      <span className="rating-stars">
        <Stars count={max} />
        <span style={{ clipPath: `inset(0 ${100 - clamp(value / max, 0, 1) * 100}% 0 0)` }}>
          <Stars count={max} />
        </span>
      </span>
    </span>
  );
}

type LikeButtonProps = {
  liked: boolean;
  /** Includes the user's own like. */
  count: number;
  onToggle: (liked: boolean) => void;
  label?: string;
  disabled?: boolean;
  locale?: string;
  className?: string;
};

/** A heart that toggles, with its count. Pairs with `useOptimistic`. */
export function LikeButton({
  liked,
  count,
  onToggle,
  label = "Gefällt mir",
  disabled,
  locale,
  className,
}: LikeButtonProps) {
  return (
    <button
      type="button"
      className={classNames("like-button", className)}
      aria-label={`${label}: ${numberText(count, { locale })}`}
      aria-pressed={liked}
      disabled={disabled}
      onClick={() => onToggle(!liked)}
    >
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M8 13.8C3.5 10.7 1.8 8.5 1.8 6.1A3.2 3.2 0 0 1 8 4.9a3.2 3.2 0 0 1 6.2 1.2c0 2.4-1.7 4.6-6.2 7.7z" />
      </svg>
      <AnimatedNumber value={count} locale={locale} />
    </button>
  );
}

type CountBadgeProps = {
  count: number;
  /** Accessible text, e.g. „3 neue Nachrichten“. */
  label: string;
  /** Larger counts are written as „99+“. */
  max?: number;
  /** What the badge sits on, e.g. an icon. */
  children: ReactNode;
  className?: string;
};

/** A count on the corner of an icon. It is gone at zero and pops when the count changes. */
export function CountBadge({ count, label, max = 99, children, className }: CountBadgeProps) {
  const { run } = useChange(count);
  return (
    <span className={classNames("count-badge", className)}>
      {children}
      {count > 0 && (
        <span className="count-badge-count" key={run}>
          <span aria-hidden="true">{count > max ? `${max}+` : count}</span>
          <span className="visually-hidden">{label}</span>
        </span>
      )}
    </span>
  );
}
