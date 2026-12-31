import { useEffect, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";

import { classes, reducedMotion } from "../motion.js";

export type PixelSwapProps = {
  first: ReactNode;
  second: ReactNode;
  /** `hover` also reacts to focus, `click` to Enter and Space; `manual` follows `active` only. */
  trigger?: "hover" | "click" | "manual";
  active?: boolean;
  columns?: number;
  rows?: number;
  /** Milliseconds for the whole swap. */
  duration?: number;
  className?: string;
};

/** A fixed scatter from 0 to 1, so each square gets its own moment and every render the same one. */
const scatter = (at: number): number => Math.abs(Math.sin((at + 1) * 12.9898) * 43758.5453) % 1;

/** Two contents that change places behind a mosaic of squares. */
export function PixelSwap({
  first,
  second,
  trigger = "hover",
  active = false,
  columns = 10,
  rows = 6,
  duration = 700,
  className,
}: PixelSwapProps) {
  const [own, setOwn] = useState(false);
  const wanted = trigger === "manual" ? active : own;
  const [shown, setShown] = useState(wanted);
  const [covered, setCovered] = useState(false);
  const half = duration / 2;

  useEffect(() => {
    if (wanted === shown) {
      setCovered(false);
      return undefined;
    }
    if (reducedMotion()) {
      setShown(wanted);
      return undefined;
    }
    setCovered(true);
    const timer = setTimeout(() => setShown(wanted), half);
    return () => clearTimeout(timer);
  }, [wanted, shown, half]);

  const toggle = (event: KeyboardEvent): void => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    setOwn(!own);
  };
  const handlers =
    trigger === "hover"
      ? {
          tabIndex: 0,
          onPointerEnter: () => setOwn(true),
          onPointerLeave: () => setOwn(false),
          onFocus: () => setOwn(true),
          onBlur: () => setOwn(false),
        }
      : trigger === "click"
        ? { tabIndex: 0, role: "button", "aria-pressed": own, onClick: () => setOwn(!own), onKeyDown: toggle }
        : {};

  return (
    <div className={classes("fx-pixel-swap", covered && "fx-covered", className)} {...handlers}>
      <div className="fx-swap-face" inert={shown || undefined} data-shown={!shown}>
        {first}
      </div>
      <div className="fx-swap-face" inert={!shown || undefined} data-shown={shown}>
        {second}
      </div>
      <span
        className="fx-pixels"
        aria-hidden="true"
        style={
          {
            gridTemplate: `repeat(${rows}, 1fr) / repeat(${columns}, 1fr)`,
            "--fx-step": `${half / 2}ms`,
          } as CSSProperties
        }
      >
        {Array.from({ length: columns * rows }, (_, at) => (
          <i key={at} style={{ "--fx-delay": `${scatter(at) * (half / 2)}ms` } as CSSProperties} />
        ))}
      </span>
    </div>
  );
}
