import type { ReactNode } from "react";
import { ProgressBar } from "../ProgressBar.js";
import { clamp, classNames, clockText, numberText, type NumberTextProps, wrap } from "./text.js";
import { useTween } from "./useTween.js";

export type NumberMeterVariant = "progress" | "ring" | "gauge" | "countdown" | "stopwatch" | "dial" | "ruler";

type Props = NumberTextProps & {
  value: number;
  /** Accessible name; the app says what is measured. */
  label: string;
  variant?: NumberMeterVariant;
  /** Range of `progress`, `ring`, `gauge` and `countdown`. */
  min?: number;
  max?: number;
  className?: string;
};

interface Drawing {
  value: number;
  /** Position in the range, 0 to 1. */
  share: number;
  text: string;
  settings: NumberTextProps;
}

const RADIUS = 42;

/** A point on a circle around the middle, 0° is up. */
const onCircle = (degrees: number, radius: number): { x: number; y: number } => ({
  x: 50 + Math.sin((degrees * Math.PI) / 180) * radius,
  y: 50 - Math.cos((degrees * Math.PI) / 180) * radius,
});

function Tick({ angle, from, to }: { angle: number; from: number; to: number }) {
  const start = onCircle(angle, from);
  const end = onCircle(angle, to);
  return <line className="meter-tick" x1={start.x} y1={start.y} x2={end.x} y2={end.y} />;
}

function Ring({ share, children }: { share: number; children: ReactNode }) {
  return (
    <>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle className="meter-track" cx="50" cy="50" r={RADIUS} />
        <circle
          className="meter-fill"
          cx="50"
          cy="50"
          r={RADIUS}
          pathLength="1"
          strokeDasharray="1 1"
          strokeDashoffset={1 - share}
          // A round cap would leave a dot at zero
          opacity={share > 0 ? 1 : 0}
        />
      </svg>
      <span className="meter-middle">{children}</span>
    </>
  );
}

function Gauge({ share, text }: Drawing) {
  const arc = "M8 50A42 42 0 0 1 92 50";
  return (
    <>
      <svg viewBox="0 0 100 58" aria-hidden="true">
        <path className="meter-track" d={arc} />
        <path className="meter-fill" d={arc} pathLength="1" strokeDasharray="1 1" strokeDashoffset={1 - share} opacity={share > 0 ? 1 : 0} />
        {Array.from({ length: 9 }, (_, index) => (
          <Tick key={index} angle={index * 22.5 - 90} from={32} to={index % 2 ? 34 : 36} />
        ))}
        <line className="meter-hand" x1="50" y1="50" x2="50" y2="22" style={{ transform: `rotate(${share * 180 - 90}deg)` }} />
        <circle className="meter-hub" cx="50" cy="50" r="4" />
      </svg>
      <span>{text}</span>
    </>
  );
}

function Stopwatch({ value, text }: Drawing) {
  return (
    <>
      <svg viewBox="0 -14 100 114" aria-hidden="true">
        <path className="meter-case" d="M50 8V-6M42 -9H58" />
        <circle className="meter-case" cx="50" cy="50" r={RADIUS} />
        {Array.from({ length: 12 }, (_, index) => (
          <Tick key={index} angle={index * 30} from={34} to={38} />
        ))}
        <line className="meter-hand" x1="50" y1="56" x2="50" y2="18" style={{ transform: `rotate(${value * 6}deg)` }} />
        <circle className="meter-hub" cx="50" cy="50" r="3.5" />
      </svg>
      <span>{text}</span>
    </>
  );
}

function Dial({ value, text }: Drawing) {
  return (
    <>
      <svg viewBox="0 -10 100 110" aria-hidden="true">
        <path className="meter-mark" d="M45 -8H55L50 0z" />
        <g className="meter-dial" style={{ transform: `rotate(${value * -36}deg)` }}>
          <circle cx="50" cy="50" r="46" />
          {Array.from({ length: 10 }, (_, digit) => (
            <text key={digit} x="50" y="18" transform={`rotate(${digit * 36} 50 50)`} data-on={digit === wrap(Math.round(value), 10)}>
              {digit}
            </text>
          ))}
          <circle className="meter-knob" cx="50" cy="50" r="18" />
        </g>
      </svg>
      <span>{text}</span>
    </>
  );
}

/** Ticks to each side of the pointer. */
const REACH = 12;

function Ruler({ value, text, settings }: Drawing) {
  const shown = useTween(value);
  const first = Math.ceil(shown - REACH);
  return (
    <>
      <span>{text}</span>
      <svg viewBox="0 0 120 30" aria-hidden="true">
        {Array.from({ length: REACH * 2 }, (_, index) => first + index).map((tick) => {
          const x = 60 + (tick - shown) * 5;
          return (
            <g key={tick} opacity={clamp((REACH - Math.abs(tick - shown)) / 4, 0, 1)}>
              <line className="meter-tick" x1={x} y1="4" x2={x} y2={tick % 5 ? 11 : 15} />
              {tick % 10 === 0 && (
                <text x={x} y="27">
                  {numberText(tick, { locale: settings.locale })}
                </text>
              )}
            </g>
          );
        })}
        <line className="meter-mark" x1="60" y1="1" x2="60" y2="18" />
      </svg>
    </>
  );
}

/**
 * A number together with a picture of its size. `ring` and `progress` write the share in percent, the others the value;
 * `countdown` takes the seconds left and `stopwatch` the seconds gone, the app does the ticking (`useNow`).
 */
export function NumberMeter({ value, label, variant = "ring", min = 0, max = 100, format, locale, className }: Props) {
  const share = max > min ? clamp((value - min) / (max - min), 0, 1) : 0;
  const settings = { format, locale };
  const percent = numberText(share, { format: { style: "percent", ...format }, locale });
  const classes = classNames("number-meter", `number-meter-${variant}`, className);
  const drawing = { value, share, text: numberText(value, settings), settings };

  switch (variant) {
    case "progress":
      return (
        <div className={classes}>
          <span aria-hidden="true">{percent}</span>
          <ProgressBar value={share * 100} label={label} />
        </div>
      );
    case "ring":
    case "gauge":
      return (
        <div
          className={classes}
          role="meter"
          aria-label={label}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={clamp(value, min, max)}
          aria-valuetext={variant === "ring" ? percent : drawing.text}
        >
          {variant === "ring" ? <Ring share={share}>{percent}</Ring> : <Gauge {...drawing} />}
        </div>
      );
    case "countdown":
      return (
        <div className={classes} role="timer" aria-label={label}>
          <Ring share={share}>{drawing.text}</Ring>
        </div>
      );
    case "stopwatch":
      return (
        <div className={classes} role="timer" aria-label={label}>
          <Stopwatch {...drawing} text={clockText(value)} />
        </div>
      );
    default:
      return (
        <div className={classes} role="img" aria-label={`${label}: ${drawing.text}`}>
          {variant === "dial" ? <Dial {...drawing} /> : <Ruler {...drawing} />}
        </div>
      );
  }
}
