import { Fragment, useMemo } from "react";

import { classes } from "../motion.js";
import { diffWords } from "./diffWords.js";

export type RewriteDiffProps = {
  before: string;
  after: string;
  /** pending: the changes are marked. accepted or rejected: only that text is left. */
  state?: "pending" | "accepted" | "rejected";
  onAccept?: () => void;
  onReject?: () => void;
  acceptLabel?: string;
  rejectLabel?: string;
  className?: string;
};

/** A suggested rewrite, word by word: old words are struck, new ones light up, then one side wins. */
export function RewriteDiff({
  before,
  after,
  state = "pending",
  onAccept,
  onReject,
  acceptLabel = "Übernehmen",
  rejectLabel = "Verwerfen",
  className,
}: RewriteDiffProps) {
  const parts = useMemo(() => diffWords(before, after), [before, after]);
  return (
    <div className={classes("fx-diff", className)} data-state={state}>
      <p>
        {parts.map((part, at) => {
          if (part.kind === "same") return <Fragment key={at}>{part.text}</Fragment>;
          const Tag = part.kind === "gone" ? "del" : "ins";
          return (
            <Tag key={at} style={{ animationDelay: `${at * 60}ms` }}>
              {part.text}
            </Tag>
          );
        })}
      </p>
      {state === "pending" && (onAccept || onReject) ? (
        <div className="fx-diff-actions">
          {onReject ? (
            <button type="button" className="fx-plain" onClick={onReject}>
              {rejectLabel}
            </button>
          ) : null}
          {onAccept ? (
            <button type="button" className="fx-diff-accept fx-plain" onClick={onAccept}>
              {acceptLabel}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
