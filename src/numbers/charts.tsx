import { AnimatedNumber } from "./AnimatedNumber.js";
import { classNames, numberText, type NumberTextProps } from "./text.js";

type SparklineProps = NumberTextProps & {
  /** Oldest first. */
  values: number[];
  /** Accessible name in front of the summary. */
  label: string;
  className?: string;
};

const WIDTH = 100;
const HEIGHT = 32;
const EDGE = 4;

/** The course of a number as a small line, with the latest value at its end. */
export function Sparkline({ values, label, format, locale, className }: SparklineProps) {
  const first = values[0];
  const last = values.at(-1);
  if (first === undefined || last === undefined) return null;
  const settings = { format, locale };
  const lowest = Math.min(...values);
  const spread = Math.max(...values) - lowest;
  const points = values.map((value, index) => ({
    x: values.length > 1 ? EDGE + (index / (values.length - 1)) * (WIDTH - 2 * EDGE) : WIDTH / 2,
    // A flat course runs through the middle
    y: spread > 0 ? HEIGHT - EDGE - ((value - lowest) / spread) * (HEIGHT - 2 * EDGE) : HEIGHT / 2,
  }));
  const line = `M${points.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`;
  const end = points[points.length - 1] as { x: number; y: number };
  const start = points[0] as { x: number; y: number };
  return (
    <span
      className={classNames("sparkline", className)}
      role="img"
      aria-label={`${label}: von ${numberText(first, settings)} auf ${numberText(last, settings)}`}
    >
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
        <path className="sparkline-area" d={`${line}V${HEIGHT}H${start.x.toFixed(1)}z`} />
        <path className="sparkline-line" d={line} />
        <circle r="2.5" style={{ transform: `translate(${end.x.toFixed(1)}px, ${end.y.toFixed(1)}px)` }} />
      </svg>
      <AnimatedNumber value={last} format={format} locale={locale} />
    </span>
  );
}

type BarLabelsProps = NumberTextProps & {
  /** Values from zero up; negative ones are drawn as zero. */
  items: { label: string; value: number }[];
  /** Accessible name of the chart. */
  label: string;
  /** Index of the emphasised bar. */
  highlight?: number;
  className?: string;
};

/** A few bars, each with its number on top. Screen readers get a plain list. */
export function BarLabels({ items, label, highlight, format, locale, className }: BarLabelsProps) {
  const highest = Math.max(0, ...items.map(({ value }) => value));
  return (
    <ul className={classNames("bar-labels", className)} aria-label={label}>
      {items.map((item, index) => (
        <li key={item.label} data-highlight={index === highlight}>
          <span className="bar-labels-name">{item.label}</span>
          <span className="bar-labels-plot">
            <span
              className="bar-labels-bar"
              style={{ height: `${highest > 0 ? (Math.max(0, item.value) / highest) * 100 : 0}%` }}
            >
              <AnimatedNumber value={item.value} variant="count" format={format} locale={locale} />
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}
