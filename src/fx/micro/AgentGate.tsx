import { useId, type ReactNode } from "react";

import { classes } from "../motion.js";
import { StatusMark } from "./StatusMark.js";

export type AgentGateProps = {
  /** What the agent wants to do. */
  title: string;
  /** The command, path or other detail to check before allowing it. */
  detail?: ReactNode;
  state: "asking" | "allowed" | "denied";
  onAllow: () => void;
  onDeny: () => void;
  /** Shows a third button that also remembers the answer. */
  onAlways?: () => void;
  texts?: Partial<typeof TEXTS>;
  className?: string;
};

const TEXTS = { allow: "Erlauben", always: "Immer erlauben", deny: "Ablehnen", allowed: "Erlaubt", denied: "Abgelehnt" };

/** The question before an agent acts: what, the detail, and the answer. Once answered it folds to one line. */
export function AgentGate({ title, detail, state, onAllow, onDeny, onAlways, texts, className }: AgentGateProps) {
  const id = useId();
  const text = { ...TEXTS, ...texts };
  const asking = state === "asking";
  return (
    <div className={classes("fx-gate", className)} data-state={state} role="group" aria-labelledby={id}>
      <div className="fx-gate-head">
        <StatusMark status={asking ? "warning" : state === "allowed" ? "success" : "error"} label={asking ? title : text[state]} size={22} />
        <strong id={id}>{title}</strong>
        {asking ? null : <span>{text[state]}</span>}
      </div>
      <div className="fx-gate-more" inert={!asking}>
        <div>
          {detail ? <code>{detail}</code> : null}
          <div className="fx-gate-actions">
            <button type="button" className="fx-gate-deny fx-plain" onClick={onDeny}>
              {text.deny}
            </button>
            {onAlways ? (
              <button type="button" className="fx-plain" onClick={onAlways}>
                {text.always}
              </button>
            ) : null}
            <button type="button" className="fx-gate-allow fx-plain" onClick={onAllow}>
              {text.allow}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
