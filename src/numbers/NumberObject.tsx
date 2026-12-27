import { AnimatedNumber } from "./AnimatedNumber.js";
import { clamp, classNames } from "./text.js";

export type NumberObjectVariant = "dice" | "abacus" | "tally" | "calendar" | "elevator";

type Props = {
  /** A whole number. Dice show 1 to 6, the abacus 0 to 99, tally marks 0 to 100; anything beyond is cut off. */
  value: number;
  /** Accessible name; the app says what is counted. */
  label: string;
  variant?: NumberObjectVariant;
  /** Head of the calendar sheet, e.g. the month. */
  caption?: string;
  className?: string;
};

// Pips by their place in a 3 × 3 grid
const PIPS: Record<number, number[]> = {
  1: [4],
  2: [2, 6],
  3: [2, 4, 6],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function Dice({ value }: { value: number }) {
  const pips = PIPS[value];
  return (
    // The key lets the die roll again on every change
    <svg viewBox="0 0 30 30" key={value} aria-hidden="true">
      <rect width="30" height="30" rx="6" />
      {Array.from({ length: 9 }, (_, place) => (
        <circle key={place} cx={7 + (place % 3) * 8} cy={7 + Math.floor(place / 3) * 8} r="2.6" data-lit={pips?.includes(place)} />
      ))}
    </svg>
  );
}

function Abacus({ value }: { value: number }) {
  return (
    <svg viewBox="0 0 100 40" aria-hidden="true">
      <path d="M3 2V38M97 2V38M3 12H97M3 28H97" />
      {[Math.floor(value / 10), value % 10].map((count, row) =>
        Array.from({ length: 10 }, (_, bead) => {
          const counted = bead >= 10 - count;
          return (
            <rect
              key={`${row} ${bead}`}
              data-lit={counted}
              width="6"
              height="11"
              rx="3"
              y={row * 16 + 6.5}
              style={{ transform: `translateX(${5 + bead * 6.8 + (counted ? 22 : 0)}px)` }}
            />
          );
        }),
      )}
    </svg>
  );
}

function Tally({ value }: { value: number }) {
  return Array.from({ length: Math.ceil(value / 5) }, (_, group) => (
    <svg viewBox="0 0 24 20" key={group} aria-hidden="true">
      {Array.from({ length: Math.min(5, value - group * 5) }, (_mark, mark) => (
        <path key={mark} pathLength="1" d={mark === 4 ? "M1 16L23 4" : `M${4.5 + mark * 5} 2V18`} data-lit={mark === 4} />
      ))}
    </svg>
  ));
}

/** A small number as a thing: a die, an abacus, tally marks, a calendar sheet or the floor display of a lift. */
export function NumberObject({ value, label, variant = "dice", caption, className }: Props) {
  const limits = { dice: [1, 6], abacus: [0, 99], tally: [0, 100], calendar: [0, 99], elevator: [-Infinity, Infinity] } as const;
  const [min, max] = limits[variant];
  const whole = clamp(Math.round(value), min, max);
  return (
    <span
      className={classNames("number-object", `number-object-${variant}`, className)}
      role="img"
      aria-label={`${label}: ${[whole, caption].filter((part) => part !== undefined).join(" ")}`}
    >
      {variant === "dice" && <Dice value={whole} />}
      {variant === "abacus" && <Abacus value={whole} />}
      {variant === "tally" && <Tally value={whole} />}
      {variant === "calendar" && (
        <>
          <span className="number-object-head">{caption}</span>
          <AnimatedNumber value={whole} variant="flip" />
        </>
      )}
      {variant === "elevator" && <AnimatedNumber value={whole} variant="push" />}
    </span>
  );
}

type ScoreboardProps = {
  home: number;
  away: number;
  homeLabel?: string;
  awayLabel?: string;
  className?: string;
};

/** Two scores on flip cards; the leading side is underlined. */
export function Scoreboard({ home, away, homeLabel = "Heim", awayLabel = "Gast", className }: ScoreboardProps) {
  return (
    <span className={classNames("scoreboard", className)} role="group">
      <span data-leading={home > away}>
        <small>{homeLabel}</small>
        <AnimatedNumber value={home} variant="flip" />
      </span>
      <span aria-hidden="true">:</span>
      <span data-leading={away > home}>
        <small>{awayLabel}</small>
        <AnimatedNumber value={away} variant="flip" />
      </span>
    </span>
  );
}
