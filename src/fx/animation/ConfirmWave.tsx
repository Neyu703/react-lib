import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

import { animate, classes, reducedMotion } from "../motion.js";

export type ConfirmWaveProps = {
  /** True shows `after`; the wave runs whenever it changes. */
  done: boolean;
  /** The first state, with the button that confirms. */
  children: ReactNode;
  /** The state the wave leads to. */
  after: ReactNode;
  /** Colour of the wave, any CSS colour. */
  color?: string;
  className?: string;
};

const DURATION = 760;
/** Strongest displacement in pixels, reached halfway. */
const BEND = 26;

/** Confirming sends a wave of colour out from the button: it bends the surface and leaves the next state behind. */
export function ConfirmWave({ done, children, after, color, className }: ConfirmWaveProps) {
  const id = `fx-flood-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const root = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([null, null]);
  const bend = useRef<SVGFEDisplacementMapElement>(null);
  const progress = useRef(done ? 1 : 0);
  const pressed = useRef<{ x: number; y: number } | null>(null);
  const shown = useRef(done);
  const [running, setRunning] = useState(false);

  const write = (value: number): void => {
    progress.current = value;
    root.current!.style.setProperty("--fx-flood", String(value));
    root.current!.style.setProperty("--fx-crest", String(Math.sin(Math.PI * value)));
    bend.current!.setAttribute("scale", String(Math.sin(Math.PI * value) * BEND));
  };

  /** Where the wave starts: where the pointer went down, else the focused control, else the middle. */
  const start = (): void => {
    const element = root.current!;
    const box = element.getBoundingClientRect();
    let point = pressed.current;
    const active = document.activeElement;
    if (!point && active && element.contains(active)) {
      const control = active.getBoundingClientRect();
      point = { x: control.left + control.width / 2 - box.left, y: control.top + control.height / 2 - box.top };
    }
    const { x, y } = point ?? { x: box.width / 2, y: box.height / 2 };
    element.style.setProperty("--fx-x", `${x}px`);
    element.style.setProperty("--fx-y", `${y}px`);
    element.style.setProperty("--fx-reach", `${Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y))}px`);
  };

  useLayoutEffect(() => {
    const target = done ? 1 : 0;
    if (shown.current !== done) {
      shown.current = done;
      const leaving = layers.current[1 - target]!;
      const held = leaving.contains(document.activeElement);
      // an interrupted wave runs back to where it came from
      if (progress.current === 1 - target) start();
      pressed.current = null;
      if (held) layers.current[target]!.focus({ preventScroll: true });
    }
    const from = progress.current;
    if (from === target || reducedMotion()) {
      write(target);
      setRunning(false);
      return undefined;
    }
    setRunning(true);
    return animate((elapsed) => {
      const share = Math.min(1, elapsed / (DURATION * Math.abs(target - from)));
      write(from + (target - from) * (1 - (1 - share) ** 3));
      if (share === 1) setRunning(false);
      return share < 1;
    });
  }, [done]);

  const press = (event: PointerEvent): void => {
    const box = root.current!.getBoundingClientRect();
    pressed.current = { x: event.clientX - box.left, y: event.clientY - box.top };
  };

  return (
    <div
      ref={root}
      className={classes("fx-flood", className)}
      data-done={done || undefined}
      data-running={running || undefined}
      style={{ "--fx-flood-colour": color } as CSSProperties}
      onPointerDownCapture={press}
    >
      <div className="fx-flood-surface" style={running ? { filter: `url(#${id})` } : undefined}>
        {[children, after].map((content, side) => {
          const active = side === (done ? 1 : 0);
          return (
            <div
              key={side}
              ref={(element) => {
                layers.current[side] = element;
              }}
              className="fx-flood-layer"
              tabIndex={-1}
              inert={!active}
              data-active={active || undefined}
            >
              {content}
            </div>
          );
        })}
      </div>
      <span className="fx-flood-crest" aria-hidden="true" />
      <svg className="fx-flood-filter" width="0" height="0" aria-hidden="true">
        <filter id={id} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.009 0.016" numOctaves="1" seed="7" result="noise" />
          <feDisplacementMap ref={bend} in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
    </div>
  );
}
