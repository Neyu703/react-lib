import { useEffect, useLayoutEffect, useRef } from "react";
import { pad } from "./shared/dates.js";
import { motionMs } from "./useFlip.js";

const ITEM_HEIGHT = 36;

const COPIES = 5; // the list is repeated so the wheel can spin endlessly; it re-centres on the middle copy after each stop

const WHEEL_STEP = 50; // from this delta on an event is a mouse-wheel notch; smaller ones add up to it

const NOTCH = 100; // several notches that arrive as one event

const PAGE_STEP = 5;

/** No gliding when the motion is switched off; without the lib tokens (`--motion` undefined) it stays smooth. */
const scrollMotion = (): ScrollBehavior =>
  motionMs() === 0 && getComputedStyle(document.documentElement).getPropertyValue("--motion") !== "" ? "auto" : "smooth";

interface WheelProps {
  count: number;
  value: number;
  label: string;
  onSelect: (value: number) => void;
  /** Text of a value, also read out; two digits without it. */
  format?: (value: number) => string;
}

/** One endless scroll-snap wheel (like the iOS time picker): swipe, mouse wheel, drag, click on a number or ↑/↓. */
export function Wheel({ count, value, label, onSelect, format = pad }: WheelProps) {
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<number>(0);
  // `native`: a finger or pen, where the browser scrolls by itself and only a tap is ours
  const drag = useRef<{ y: number; top: number; native: boolean } | null>(null);
  const wheel = useRef<{ target: number | null; delta: number }>({ target: null, delta: 0 });

  useLayoutEffect(() => {
    if (ref.current) ref.current.scrollTop = (2 * count + value) * ITEM_HEIGHT;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // One mouse-wheel notch (deltaY ~100) moves exactly one number; small trackpad deltas add up to a step first.
  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const onWheel = (event: WheelEvent): void => {
      event.preventDefault();
      // Lines or pages (Firefox) are notches whatever their number says
      const notched = event.deltaMode !== 0 || Math.abs(event.deltaY) >= WHEEL_STEP;
      wheel.current.delta = notched ? 0 : wheel.current.delta + event.deltaY;
      const steps = notched
        ? Math.sign(event.deltaY) * Math.max(1, Math.floor(Math.abs(event.deltaY) / NOTCH))
        : Math.trunc(wheel.current.delta / WHEEL_STEP);
      if (steps === 0) return;
      if (!notched) wheel.current.delta -= steps * WHEEL_STEP;
      wheel.current.target =
        (wheel.current.target ?? Math.round(element.scrollTop / ITEM_HEIGHT)) + steps;
      element.scrollTo({ top: wheel.current.target * ITEM_HEIGHT, behavior: scrollMotion() });
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, []);

  const settle = (): void => {
    const element = ref.current;
    if (!element || drag.current) return;
    wheel.current = { target: null, delta: 0 };
    const index = Math.round(element.scrollTop / ITEM_HEIGHT);
    const selected = ((index % count) + count) % count;
    if (index < count || index >= (COPIES - 1) * count)
      element.scrollTop = (2 * count + selected) * ITEM_HEIGHT;
    onSelect(selected);
  };
  const onScroll = (): void => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(settle, 120);
  };
  const nudge = (steps: number): void =>
    ref.current?.scrollBy({ top: steps * ITEM_HEIGHT, behavior: scrollMotion() });
  /** Jumps to a number from wherever the wheel is scrolled to. */
  const jump = (target: number): void => {
    const index = Math.round((ref.current as HTMLDivElement).scrollTop / ITEM_HEIGHT);
    nudge(target - (((index % count) + count) % count));
  };

  return (
    <div
      ref={ref}
      className="time-wheel"
      role="spinbutton"
      tabIndex={0}
      aria-label={label}
      aria-valuenow={value}
      aria-valuetext={format(value)}
      aria-valuemin={0}
      aria-valuemax={count - 1}
      onScroll={onScroll}
      onKeyDown={(event) => {
        if (event.key === "ArrowUp") {
          event.preventDefault();
          nudge(-1);
        }
        if (event.key === "ArrowDown") {
          event.preventDefault();
          nudge(1);
        }
        const page = { PageUp: -PAGE_STEP, PageDown: PAGE_STEP }[event.key];
        const end = { Home: 0, End: count - 1 }[event.key];
        if (page !== undefined) {
          event.preventDefault();
          nudge(page);
        }
        if (end !== undefined) {
          event.preventDefault();
          jump(end);
        }
      }}
      onPointerDown={(event) => {
        if (event.button !== 0 || !ref.current) return;
        const native = event.pointerType === "touch" || event.pointerType === "pen";
        drag.current = { y: event.clientY, top: ref.current.scrollTop, native };
        if (native) return;
        ref.current.style.scrollSnapType = "none";
        ref.current.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (drag.current && !drag.current.native && ref.current)
          ref.current.scrollTop = drag.current.top - (event.clientY - drag.current.y);
      }}
      onPointerUp={(event) => {
        const element = ref.current;
        if (!element || !drag.current) return;
        const { y, native } = drag.current;
        const moved = Math.abs(event.clientY - y) > 4;
        drag.current = null;
        if (native) {
          // Moved without the browser taking over: whatever it scrolled still has to be reported
          if (moved) return onScroll();
        } else {
          element.releasePointerCapture(event.pointerId);
          element.style.scrollSnapType = "";
        }
        const index = Math.round(element.scrollTop / ITEM_HEIGHT);
        // a click jumps to the clicked number (row offset from the centre band)
        const offset = moved
          ? 0
          : Math.floor((event.clientY - element.getBoundingClientRect().top) / ITEM_HEIGHT) - 2;
        element.scrollTo({ top: (index + offset) * ITEM_HEIGHT, behavior: scrollMotion() });
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(settle, 250);
      }}
      // The browser took the gesture over to scroll: what it scrolls to still has to arrive
      onPointerCancel={() => {
        if (!drag.current || !ref.current) return;
        drag.current = null;
        ref.current.style.scrollSnapType = "";
        onScroll();
      }}
    >
      {Array.from({ length: COPIES * count }, (_, index) => (
        <div
          key={index}
          className="time-wheel-item"
        >
          {format(index % count)}
        </div>
      ))}
    </div>
  );
}
