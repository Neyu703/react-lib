import type { CSSProperties, ReactNode } from "react";

import { classes } from "../motion.js";

export type CometDialProps = {
  label: string;
  /** 0 to 1; leave out while the end is unknown, then the comet keeps circling. */
  value?: number;
  size?: number;
  /** Shown in the middle instead of the percentage. */
  children?: ReactNode;
  className?: string;
};

/** A progress ring led by a glowing comet head. */
export function CometDial({ label, value, size = 120, children, className }: CometDialProps) {
  const known = value !== undefined;
  const share = known ? Math.min(1, Math.max(0, value)) : 0.3;
  const percent = Math.round(share * 100);
  return (
    <span
      className={classes("fx-dial", className)}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={known ? percent : undefined}
      data-turning={!known || undefined}
      style={{ "--fx-share": share, inlineSize: size, blockSize: size } as CSSProperties}
    >
      <span className="fx-dial-track" aria-hidden="true" />
      <span className="fx-dial-tail" aria-hidden="true" />
      <span className="fx-dial-head" aria-hidden="true">
        <i />
      </span>
      <span className="fx-dial-text">{children ?? (known ? `${percent} %` : null)}</span>
    </span>
  );
}
