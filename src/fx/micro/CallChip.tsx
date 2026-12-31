import { useId, useState, type ReactNode } from "react";

import { classes } from "../motion.js";
import { StatusMark } from "./StatusMark.js";

export type CallChipProps = {
  /** Name of the tool that was called. */
  name: string;
  status: "busy" | "success" | "error";
  /** Short note beside the name, e.g. the file or the duration. */
  meta?: string;
  /** Arguments or result; with it the chip opens. */
  children?: ReactNode;
  className?: string;
};

/** A tool call as a small chip: it spins while running, then shows how it went. */
export function CallChip({ name, status, meta, children, className }: CallChipProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const head = (
    <>
      <StatusMark status={status} size={18} />
      <b>{name}</b>
      {meta ? <span>{meta}</span> : null}
    </>
  );
  return (
    <div className={classes("fx-call", className)} data-status={status} data-open={open || undefined}>
      {children ? (
        <button type="button" className="fx-call-head fx-plain" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          {head}
        </button>
      ) : (
        <div className="fx-call-head">{head}</div>
      )}
      {children ? (
        <div className="fx-call-more" id={id} inert={!open}>
          <div>
            <pre>{children}</pre>
          </div>
        </div>
      ) : null}
    </div>
  );
}
