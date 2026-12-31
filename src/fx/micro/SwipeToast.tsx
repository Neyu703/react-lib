import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { classes } from "../motion.js";

export type SwipeToastProps = {
  children: ReactNode;
  /** Runs once the toast has left: swiped away, closed or timed out. Remove it from your list then. */
  onDismiss: () => void;
  /** How long it stays; 0 keeps it until dismissed. Pointing at it or focusing it pauses the time. */
  durationMs?: number;
  tone?: "neutral" | "success" | "danger";
  closeLabel?: string;
  className?: string;
};

/** A swipe this far (px) or this fast (px per ms) throws the toast out. */
const THROW_PX = 90;
const THROW_SPEED = 0.6;
/** Time of the way out; the style uses the same. */
export const TOAST_LEAVE_MS = 220;

/** A toast you can flick away, with a bar that shows how long it still stays. */
export function SwipeToast({ children, onDismiss, durationMs = 5000, tone = "neutral", closeLabel = "Schließen", className }: SwipeToastProps) {
  const [drag, setDrag] = useState(0);
  /** Direction it leaves in, or 0 while it stays. */
  const [leaving, setLeaving] = useState(0);
  const [held, setHeld] = useState({ pointer: false, focus: false });
  const start = useRef<{ x: number; time: number } | null>(null);
  const rest = useRef(durationMs);
  const dismiss = useRef(onDismiss);
  dismiss.current = onDismiss;
  const paused = held.pointer || held.focus || drag !== 0;

  useEffect(() => {
    if (!durationMs || paused || leaving) return undefined;
    const since = performance.now();
    const timer = setTimeout(() => setLeaving(1), rest.current);
    return () => {
      clearTimeout(timer);
      rest.current -= performance.now() - since;
    };
  }, [durationMs, paused, leaving]);

  useEffect(() => {
    if (!leaving) return undefined;
    const timer = setTimeout(() => dismiss.current(), TOAST_LEAVE_MS);
    return () => clearTimeout(timer);
  }, [leaving]);

  return (
    <div
      className={classes("fx-toast", className)}
      role={tone === "danger" ? "alert" : "status"}
      data-tone={tone}
      data-dragging={drag ? true : undefined}
      data-leaving={leaving || undefined}
      data-paused={paused || undefined}
      style={{ "--fx-drag": `${drag}px`, "--fx-side": leaving, "--fx-time": `${durationMs}ms` } as CSSProperties}
      onPointerEnter={(event) => event.pointerType === "mouse" && setHeld((now) => ({ ...now, pointer: true }))}
      onPointerLeave={() => setHeld((now) => ({ ...now, pointer: false }))}
      onFocus={() => setHeld((now) => ({ ...now, focus: true }))}
      onBlur={() => setHeld((now) => ({ ...now, focus: false }))}
      onKeyDown={(event) => event.key === "Escape" && setLeaving(1)}
      onPointerDown={(event) => {
        if (event.button > 0 || (event.target as Element).closest("button,a")) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        start.current = { x: event.clientX, time: event.timeStamp };
      }}
      onPointerMove={(event) => start.current && setDrag(event.clientX - start.current.x)}
      onPointerUp={(event) => {
        const origin = start.current;
        start.current = null;
        if (!origin) return;
        const way = event.clientX - origin.x;
        const speed = Math.abs(way) / Math.max(1, event.timeStamp - origin.time);
        if (Math.abs(way) >= THROW_PX || (speed >= THROW_SPEED && Math.abs(way) > 20)) setLeaving(Math.sign(way));
        else setDrag(0);
      }}
      onPointerCancel={() => {
        start.current = null;
        setDrag(0);
      }}
    >
      <div className="fx-toast-body">{children}</div>
      <button type="button" className="fx-toast-close fx-plain" aria-label={closeLabel} title={closeLabel} onClick={() => setLeaving(1)}>
        ×
      </button>
      {durationMs ? <span className="fx-toast-time" aria-hidden="true" /> : null}
    </div>
  );
}
