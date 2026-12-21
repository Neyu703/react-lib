import { useCallback, useEffect } from "react";
import { useReactLibDispatch } from "../../core/hooks.js";
import { Notice } from "./Notice.js";
import type { FeedbackItem, NoticeStackProps } from "./types.js";

/** Renders a list of messages in order; renders nothing while the list is empty. */
export function NoticeStack({ items, dismissAction, className }: NoticeStackProps) {
  const dispatch = useReactLibDispatch();
  const dismiss = useCallback(
    (id: number): void => {
      dispatch(dismissAction(id));
    },
    [dispatch, dismissAction],
  );
  if (items.length === 0) return null;
  return (
    <div className={["notice-stack", className ?? ""].filter(Boolean).join(" ")}>
      {items.map((item) => (
        <TimedNotice key={item.id} item={item} onDismiss={dismiss} />
      ))}
    </div>
  );
}

/** One message; with `autoHideMs` it calls `onDismiss` after that time and cancels the timer when it leaves. */
function TimedNotice({ item, onDismiss }: { item: FeedbackItem; onDismiss: (id: number) => void }) {
  const { id, autoHideMs } = item;
  useEffect(() => {
    if (autoHideMs === undefined) return undefined;
    const timer = setTimeout(() => {
      onDismiss(id);
    }, autoHideMs);
    return () => {
      clearTimeout(timer);
    };
  }, [id, autoHideMs, onDismiss]);
  return (
    <Notice tone={item.kind} onDismiss={() => onDismiss(id)}>
      {item.text}
    </Notice>
  );
}
