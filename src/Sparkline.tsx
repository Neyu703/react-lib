export type SparklineProps = {
  /** What the line shows; start of the text screen readers get. */
  label: string;
  /** Oldest first; null leaves a gap. */
  values: readonly (number | null)[];
  format?: (value: number) => string;
  /** The text after the label; default: last, lowest and highest value. */
  describe?: (stats: { last: number; low: number; high: number }) => string;
  emptyText?: string;
  className?: string;
};

const WIDTH = 100;
const HEIGHT = 32;
/** Room above and below, so the stroke is not cut off. */
const EDGE = 3;

/** A small line without axes for the course of a value. Fills the width it gets; the last value carries a dot. */
export function Sparkline({
  label,
  values,
  format = String,
  describe = ({ last, low, high }) => `zuletzt ${format(last)}, zwischen ${format(low)} und ${format(high)}`,
  emptyText = "Keine Daten",
  className,
}: SparklineProps) {
  const points = values.flatMap((value, at) => (value === null ? [] : [{ value, at }]));
  const last = points.at(-1);
  const numbers = points.map((point) => point.value);
  const low = Math.min(...numbers);
  const high = Math.max(...numbers);
  const place = ({ value, at }: { value: number; at: number }): string => {
    const x = values.length > 1 ? (at / (values.length - 1)) * WIDTH : WIDTH / 2;
    // a flat line runs through the middle
    const y = high > low ? HEIGHT - EDGE - ((value - low) / (high - low)) * (HEIGHT - 2 * EDGE) : HEIGHT / 2;
    return `${x.toFixed(2)} ${y.toFixed(2)}`;
  };
  // "L" only from a direct neighbour, everything else starts a new piece
  const line = points
    .map((point, index) => `${points[index - 1]?.at === point.at - 1 ? "L" : "M"}${place(point)}`)
    .join("");

  return (
    <svg
      className={["sparkline", className ?? ""].filter(Boolean).join(" ")}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      role="img"
      aria-label={`${label}: ${last ? describe({ last: last.value, low, high }) : emptyText}`}
    >
      {last ? (
        <>
          <path className="sparkline-line" d={line} />
          {/* a line of no length with round ends stays a circle however wide the chart is stretched */}
          <path className="sparkline-dot" d={`M${place(last)}h0`} />
        </>
      ) : null}
    </svg>
  );
}
