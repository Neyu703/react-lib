import { type PointerEvent as ReactPointerEvent, useRef, useState } from "react";

import type { CompareSliderContract } from "../../shared/contracts.js";
import { AFTER, BEFORE, clampPercent } from "../../shared/defaults.js";
import { compareKey, curveAt, useTrail } from "../../shared/useCompareSlider.js";
import { TAP_SLOP } from "../../shared/useRulerDial.js";
import { isStill } from "../hooks/isStill.js";

type Props = CompareSliderContract & { className?: string };

/** Points along the line; enough for the bend to look round. */
const POINTS = 16;

/**
 * Two pictures on top of each other, parted by a line that is dragged sideways; its ends lag behind, so it bends and
 * swings back. Also: tap, arrow keys, Page up/down, Home and End. Vertical swipes still scroll the page.
 */
export function CompareSlider({
  label,
  before,
  after,
  value,
  onChange,
  beforeLabel = BEFORE,
  afterLabel = AFTER,
  disabled = false,
  id,
  className,
}: Props) {
  const position = clampPercent(value);
  const tail = useTrail(position, isStill);
  const handle = useRef<HTMLSpanElement>(null);
  const press = useRef<{ x: number; dragging: boolean } | null>(null);
  const [dragging, setDragging] = useState(false);

  const line = Array.from({ length: POINTS + 1 }, (_, index) => {
    const share = index / POINTS;
    return [Number(curveAt(position, tail, share).toFixed(2)), share * 100] as const;
  });

  const moveTo = (event: ReactPointerEvent<HTMLDivElement>): void => {
    const box = event.currentTarget.getBoundingClientRect();
    const next = Number(clampPercent(((event.clientX - box.left) / box.width) * 100).toFixed(1));
    if (next !== value) onChange(next);
  };
  const stop = (): void => {
    press.current = null;
    setDragging(false);
  };

  return (
    <div
      id={id}
      className={["compare", className ?? ""].filter(Boolean).join(" ")}
      data-dragging={dragging || undefined}
      data-disabled={disabled || undefined}
      onPointerDown={(event) => {
        if (disabled || event.button > 0) return;
        event.preventDefault(); // no text selection and no image drag
        event.currentTarget.setPointerCapture(event.pointerId);
        handle.current!.focus({ preventScroll: true });
        // A finger may be about to scroll the page: it moves the line only once it went sideways, or lifts
        const atOnce = event.pointerType !== "touch";
        press.current = { x: event.clientX, dragging: atOnce };
        setDragging(atOnce);
        if (atOnce) moveTo(event);
      }}
      onPointerMove={(event) => {
        const held = press.current;
        if (!held) return;
        if (!held.dragging && Math.abs(event.clientX - held.x) <= TAP_SLOP) return;
        held.dragging = true;
        setDragging(true);
        moveTo(event);
      }}
      onPointerUp={(event) => {
        if (!press.current) return;
        stop();
        moveTo(event);
      }}
      onPointerCancel={stop}
    >
      <div className="compare-layer">
        {after}
        <span className="compare-label" data-side="after">
          {afterLabel}
        </span>
      </div>
      <div
        className="compare-layer compare-before"
        style={{ clipPath: `polygon(0% 0%, ${line.map(([x, y]) => `${x}% ${y}%`).join(", ")}, 0% 100%)` }}
      >
        {before}
        <span className="compare-label" data-side="before">
          {beforeLabel}
        </span>
      </div>
      <svg className="compare-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polyline points={line.map((point) => point.join(",")).join(" ")} vectorEffect="non-scaling-stroke" />
      </svg>
      <span
        ref={handle}
        className="compare-handle"
        style={{ left: `clamp(1.375rem, ${position}%, calc(100% - 1.375rem))` }}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuenow={Math.round(position)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuetext={`${Math.round(position)} % ${beforeLabel}`}
        aria-disabled={disabled || undefined}
        onKeyDown={(event) => {
          const next = disabled ? null : compareKey(position, event.key);
          if (next === null) return;
          event.preventDefault();
          if (next !== value) onChange(next);
        }}
      />
    </div>
  );
}
