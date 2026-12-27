import type { CSSProperties } from "react";
import { classNames, numberText, type NumberTextProps } from "./text.js";

export type DotNumberVariant = "dots" | "segments" | "particles";

type Props = NumberTextProps & {
  value: number;
  variant?: DotNumberVariant;
  className?: string;
};

// Rows of 5 × 7 dots
const FONT: Record<string, string> = {
  "0": "01110 10001 10011 10101 11001 10001 01110",
  "1": "00100 01100 00100 00100 00100 00100 01110",
  "2": "01110 10001 00001 00010 00100 01000 11111",
  "3": "11111 00010 00100 00010 00001 10001 01110",
  "4": "00010 00110 01010 10010 11111 00010 00010",
  "5": "11111 10000 11110 00001 00001 10001 01110",
  "6": "00110 01000 10000 11110 10001 10001 01110",
  "7": "11111 00001 00010 00100 01000 01000 01000",
  "8": "01110 10001 10001 01110 10001 10001 01110",
  "9": "01110 10001 10001 01111 00001 00010 01100",
  "-": "00000 00000 00000 11111 00000 00000 00000",
  ".": "00000 00000 00000 00000 00000 01100 01100",
  ",": "00000 00000 00000 00000 01100 00100 01000",
};

interface Point {
  x: number;
  y: number;
}

const DOTS: Point[] = Array.from({ length: 35 }, (_, index) => ({ x: index % 5, y: Math.floor(index / 5) }));

const isLit = (char: string, { x, y }: Point): boolean => FONT[char]?.split(" ")[y]?.[x] === "1";

// Top, upper right, lower right, bottom, lower left, upper left, middle
const SEGMENTS = [
  "M1 0h3l-.6.6h-1.8z",
  "M4.2.2v3.1l-.6-.5V.8z",
  "M4.2 3.7v3.1l-.6-.6v-2z",
  "M1 7h3l-.6-.6h-1.8z",
  "M.8 3.7v3.1l.6-.6v-2z",
  "M.8.2v3.1l.6-.5V.8z",
  "M1.1 3.5l.5-.3h1.8l.5.3-.5.3H1.6z",
];
const LIT_SEGMENTS: Record<string, string> = {
  "0": "012345",
  "1": "12",
  "2": "01346",
  "3": "01236",
  "4": "1256",
  "5": "02356",
  "6": "023456",
  "7": "012",
  "8": "0123456",
  "9": "012356",
  "-": "6",
};

const PARTICLES = 96;

/** Where a particle rests: spread over the lit dots, a little off the grid, and the same on every drawing. */
function particlePlace(char: string, index: number): CSSProperties {
  const lit = DOTS.filter((dot) => isLit(char, dot));
  const { x, y } = lit[index % lit.length] ?? { x: 2, y: 3 };
  // Sunflower pattern per dot, turned a little from dot to dot
  const ring = Math.floor(index / Math.max(1, lit.length));
  const angle = ring * 2.4 + index;
  const reach = 0.18 * Math.sqrt(ring + 0.5);
  return {
    transform: `translate(${(x + 0.5 + Math.cos(angle) * reach).toFixed(2)}px, ${(y + 0.5 + Math.sin(angle) * reach).toFixed(2)}px)`,
    transitionDelay: `calc(var(--motion, 0.2s) * ${((index * 13) % 20) / 20})`,
    opacity: lit.length ? 1 : 0,
  };
}

function Sign({ char, variant }: { char: string; variant: DotNumberVariant }) {
  if (variant === "particles") {
    return Array.from({ length: PARTICLES }, (_, index) => (
      <circle key={index} r="0.17" style={particlePlace(char, index)} />
    ));
  }
  if (variant === "segments") {
    if (char === "." || char === ",") return <circle cx="2.5" cy="6.6" r="0.4" />;
    return SEGMENTS.map((path, index) => (
      <path key={path} d={path} data-lit={(LIT_SEGMENTS[char] ?? "").includes(String(index))} />
    ));
  }
  return DOTS.map((dot) => (
    <circle key={`${dot.x} ${dot.y}`} cx={dot.x + 0.5} cy={dot.y + 0.5} r="0.38" data-lit={isLit(char, dot)} />
  ));
}

/**
 * A number made of lights: a dot matrix, seven segments or a cloud of particles that regroups. Only digits, minus,
 * point and comma can be drawn, so `format` should not add a unit. Sized by the font size around it.
 */
export function DotNumber({ value, variant = "dots", format, locale, className }: Props) {
  const text = numberText(value, { format: { useGrouping: false, ...format }, locale });
  const chars = [...text];
  return (
    <span className={classNames("dot-number", `dot-number-${variant}`, className)}>
      <span className="visually-hidden">{text}</span>
      {chars.map((char, index) => (
        <svg key={chars.length - index} viewBox="0 0 5 7" aria-hidden="true">
          <Sign char={char} variant={variant} />
        </svg>
      ))}
    </span>
  );
}
