import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import { wrap } from "./text.js";
import { useChange } from "./useChange.js";
import { useTween } from "./useTween.js";

/** 1 while the number grows, -1 while it shrinks. */
export type Direction = 1 | -1;

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];

const isDigit = (char: string): boolean => char >= "0" && char <= "9";

type ColumnProps = {
  digit: number;
  direction: Direction;
  /** Full turns on top of the way to the digit. */
  turns: number;
  stretch: number;
};

/** One digit as a wheel. It keeps turning the way the number moves, so 9 → 0 is one step and not nine back. */
function Column({ digit, direction, turns, stretch }: ColumnProps) {
  const [wheel, setWheel] = useState({ digit, position: digit });
  if (wheel.digit !== digit) {
    const way = wrap((digit - wheel.digit) * direction, 10) + turns * 10;
    setWheel({ digit, position: wheel.position + way * direction });
  }
  const shown = wrap(useTween(wheel.position, stretch), 10);
  return (
    <span className="number-column">
      <span style={{ transform: `translateY(${(-shown / DIGITS.length) * 100}%)` }}>
        {DIGITS.map((each, index) => (
          <span key={index}>{each}</span>
        ))}
      </span>
    </span>
  );
}

/** One character on a split-flap card: the upper half falls and uncovers the new character. */
function FlipCard({ char }: { char: string }) {
  const { before = char, run } = useChange(char);
  return (
    <span className="number-flip" key={run}>
      <span className="number-flip-top">{char}</span>
      <span className="number-flip-bottom">{before}</span>
      {run > 0 && (
        <>
          <span className="number-flip-top number-flip-falling">{before}</span>
          <span className="number-flip-bottom number-flip-landing">{char}</span>
        </>
      )}
    </span>
  );
}

/** The old content leaves while the new one arrives in the same place; how, is up to the CSS of the variant. */
export function Swap({ children, direction, delay = 0 }: { children: string; direction: Direction; delay?: number }) {
  const { before, run } = useChange(children);
  const style = { "--number-way": direction, "--number-delay": delay } as CSSProperties;
  return (
    <span className="number-swap" style={style}>
      {before !== undefined && (
        <span className="number-leaving" key={`${run} old`}>
          {before}
        </span>
      )}
      <span className={before === undefined ? undefined : "number-arriving"} key={run}>
        {children}
      </span>
    </span>
  );
}

export type CharacterVariant = "odometer" | "slot" | "roll" | "flip" | "stagger";

/**
 * Draws a written number character by character. Places are counted from the right, so the ones stay the ones when the
 * number gets longer.
 */
export function Characters({
  text,
  direction,
  variant,
}: {
  text: string;
  direction: Direction;
  variant: CharacterVariant;
}) {
  const chars = [...text];
  const draw = (char: string, index: number): ReactNode => {
    if (variant === "stagger") {
      return (
        <Swap direction={direction} delay={index}>
          {char}
        </Swap>
      );
    }
    if (!isDigit(char)) return char;
    if (variant === "flip") return <FlipCard char={char} />;
    const slot = variant === "slot";
    // The reels of a slot machine stop one after the other
    return (
      <Column digit={Number(char)} direction={direction} turns={slot ? 1 : 0} stretch={slot ? 4 + index * 1.5 : 3} />
    );
  };
  return chars.map((char, index) => (
    <span
      className={isDigit(char) ? "number-digit" : "number-sign"}
      key={`${chars.length - index}${isDigit(char) || variant === "stagger" ? "" : char}`}
    >
      {draw(char, index)}
    </span>
  ));
}
