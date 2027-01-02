import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";

import { createMelt, MELT, type Melt } from "./meltRenderer.js";
import { animate, classes, reducedMotion } from "../motion.js";

export type MeltPicture = {
  /** From another origin it needs CORS, otherwise the tiles only overlap. */
  src: string;
  alt: string;
};

export type GooeyMeltProps = {
  first: MeltPicture;
  second: MeltPicture;
  /** Controlled state; leave out to let the component keep it. */
  merged?: boolean;
  defaultMerged?: boolean;
  onMergedChange?: (merged: boolean) => void;
  mergeLabel?: string;
  splitLabel?: string;
  className?: string;
};

/** Pixels the pointer has to travel before a press counts as a drag. */
const SLOP = 4;
const DURATION = 560;
/** Slightly past the target, then settles. */
const settle = (share: number): number => 1 + 2.2 * (share - 1) ** 3 + 1.2 * (share - 1) ** 2;

const load = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const picture = new Image();
    picture.crossOrigin = "anonymous";
    picture.onload = () => resolve(picture);
    picture.onerror = reject;
    picture.src = src;
  });

/** Two pictures that flow into one shape when dragged together. A tap or Enter does the same, Escape separates them. */
export function GooeyMelt({
  first,
  second,
  merged,
  defaultMerged = false,
  onMergedChange,
  mergeLabel = "Verschmelzen",
  splitLabel = "Trennen",
  className,
}: GooeyMeltProps) {
  const [own, setOwn] = useState(defaultMerged);
  const on = merged ?? own;
  const [at, setAt] = useState(on ? 1 : 0);
  const [dragged, setDragged] = useState<number | null>(null);
  const [liquid, setLiquid] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const melt = useRef<Melt | null>(null);
  const current = useRef(at);
  const grab = useRef<{ x: number; from: number; sign: number; moved: boolean; value: number } | null>(null);
  const swallow = useRef(false);

  const change = (next: boolean): void => {
    setOwn(next);
    if (next !== on) onMergedChange?.(next);
  };

  const place = (value: number): void => {
    current.current = value;
    setAt(value);
  };

  useEffect(() => {
    let gone = false;
    void Promise.all([load(first.src), load(second.src)]).then(
      ([one, two]) => {
        if (gone) return;
        // a new canvas per run: a released WebGL context cannot be taken again
        const surface = document.createElement("canvas");
        surface.setAttribute("aria-hidden", "true");
        host.current!.prepend(surface);
        canvas.current = surface;
        melt.current = createMelt(surface, one, two);
        if (!melt.current) return surface.remove();
        melt.current.draw(current.current);
        setLiquid(true);
      },
      () => undefined,
    );
    return () => {
      gone = true;
      melt.current?.destroy();
      melt.current = null;
      canvas.current?.remove();
      setLiquid(false);
    };
  }, [first.src, second.src]);

  useEffect(() => {
    if (typeof ResizeObserver === "undefined") return undefined;
    const sizes = new ResizeObserver(() => melt.current?.draw(current.current));
    sizes.observe(host.current!);
    return () => sizes.disconnect();
  }, []);

  useEffect(() => {
    melt.current?.draw(at);
  }, [at]);

  useEffect(() => {
    const target = dragged ?? (on ? 1 : 0);
    const from = current.current;
    // under the finger the tiles follow without delay
    if (dragged !== null || reducedMotion() || from === target) return place(target);
    return animate((elapsed) => {
      const share = Math.min(1, elapsed / DURATION);
      place(from + (target - from) * settle(share));
      return share < 1;
    });
  }, [on, dragged]);

  const down = (event: PointerEvent<HTMLButtonElement>, sign: number): void => {
    if (event.button > 0) return;
    swallow.current = false;
    grab.current = { x: event.clientX, from: current.current, sign, moved: false, value: current.current };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const move = (event: PointerEvent): void => {
    const held = grab.current;
    if (!held) return;
    const distance = event.clientX - held.x;
    if (!held.moved && Math.abs(distance) < SLOP) return;
    held.moved = true;
    const travel = Math.max(1, host.current!.clientWidth * MELT.travel);
    held.value = Math.min(1, Math.max(0, held.from + (distance * held.sign) / travel));
    setDragged(held.value);
  };
  const release = (cancelled: boolean): void => {
    const held = grab.current;
    grab.current = null;
    if (!held?.moved) return;
    swallow.current = true;
    setDragged(null);
    if (!cancelled) change(held.value > 0.5);
  };
  const click = (): void => {
    if (swallow.current) swallow.current = false;
    else change(!on);
  };
  const key = (event: KeyboardEvent): void => {
    if (event.key !== "Escape" || !on) return;
    event.preventDefault();
    event.stopPropagation();
    change(false);
  };

  return (
    <div
      ref={host}
      className={classes("fx-melt", className)}
      data-liquid={liquid || undefined}
      data-merged={on || undefined}
      data-dragging={dragged !== null || undefined}
      style={{ "--fx-melt": at } as CSSProperties}
    >
      {[first, second].map((picture, side) => (
        <button
          key={side}
          type="button"
          className="fx-melt-tile fx-plain"
          aria-pressed={on}
          aria-label={`${picture.alt}: ${on ? splitLabel : mergeLabel}`}
          onPointerDown={(event) => down(event, side === 0 ? 1 : -1)}
          onPointerMove={move}
          onPointerUp={() => release(false)}
          onPointerCancel={() => release(true)}
          onClick={click}
          onKeyDown={key}
        >
          <img src={picture.src} alt="" draggable={false} />
        </button>
      ))}
    </div>
  );
}
