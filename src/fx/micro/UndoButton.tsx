import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { classes } from "../motion.js";

export type UndoButtonProps = {
  /** Runs when the time ran out without an undo. Unmounting before that cancels. */
  onCommit: () => void;
  children: ReactNode;
  undoLabel?: string;
  delayMs?: number;
  disabled?: boolean;
  className?: string;
};

/** Acts after a short delay. Meanwhile a fuse burns around the button and a second press takes it back. */
export function UndoButton({ onCommit, children, undoLabel = "Rückgängig", delayMs = 4000, disabled, className }: UndoButtonProps) {
  const [left, setLeft] = useState<number | null>(null);
  const commit = useRef(onCommit);
  commit.current = onCommit;
  const armed = left !== null;

  useEffect(() => {
    if (!armed) return undefined;
    const end = performance.now() + delayMs;
    const tick = setInterval(() => {
      const rest = end - performance.now();
      if (rest > 0) return setLeft(Math.ceil(rest / 1000));
      clearInterval(tick);
      setLeft(null);
      commit.current();
    }, 100);
    return () => clearInterval(tick);
  }, [armed, delayMs]);

  return (
    <button
      type="button"
      className={classes("fx-fuse fx-plain", className)}
      data-armed={armed || undefined}
      disabled={disabled}
      style={{ "--fx-time": `${delayMs}ms` } as CSSProperties}
      onClick={() => setLeft(armed ? null : Math.ceil(delayMs / 1000))}
    >
      <span className="fx-fuse-face" data-face="idle" aria-hidden={armed}>
        {children}
      </span>
      <span className="fx-fuse-face" data-face="armed" aria-hidden={!armed}>
        {undoLabel} <b aria-hidden="true">{left}</b>
      </span>
      {armed ? (
        <svg className="fx-fuse-line" aria-hidden="true">
          <rect width="100%" height="100%" rx="12" pathLength={1} />
        </svg>
      ) : null}
    </button>
  );
}
