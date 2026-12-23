import { useCallback, useEffect, useRef, useState } from "react";
import { useReactLibDispatch } from "../../core/hooks.js";
import { Notice } from "./Notice.js";
import type { FeedbackItem, NoticeStackProps } from "./types.js";

/** Reading time for `autoHideMs: "auto"`: 60 ms per character, at least 4 and at most 10 seconds. */
export function autoHideDuration(text: string): number {
  return Math.min(10_000, Math.max(4_000, text.length * 60));
}

/**
 * Renders a list of messages in order; renders nothing while the list is empty. While the pointer is over the stack or
 * the focus is inside it, the auto-hide timers pause and later continue with the remaining time.
 */
export function NoticeStack({ items, dismissAction, className, maxVisible }: NoticeStackProps) {
  const dispatch = useReactLibDispatch();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  // An emptied stack leaves the page without a leave or blur event, so both flags are cleared here.
  if (items.length === 0 && (hovered || focused)) {
    setHovered(false);
    setFocused(false);
  }
  const dismiss = useCallback(
    (id: number): void => {
      // The focused close button disappears with its message and never reports a blur.
      setFocused(false);
      dispatch(dismissAction(id));
    },
    [dispatch, dismissAction],
  );
  if (items.length === 0) return null;
  const visible = maxVisible === undefined ? items : items.slice(-maxVisible);
  return (
    <div
      className={["notice-stack", className ?? ""].filter(Boolean).join(" ")}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      {visible.map((item) => (
        <TimedNotice key={item.id} item={item} paused={hovered || focused} onDismiss={dismiss} />
      ))}
    </div>
  );
}

interface TimedNoticeProps {
  item: FeedbackItem;
  paused: boolean;
  onDismiss: (id: number) => void;
}

/** One message; with `autoHideMs` it calls `onDismiss` once that time has passed outside of pauses. */
function TimedNotice({ item, paused, onDismiss }: TimedNoticeProps) {
  const { id, text, autoHideMs, count = 1 } = item;
  const duration = autoHideMs === "auto" ? autoHideDuration(text) : autoHideMs;
  const remaining = useRef(duration);
  const shownCount = useRef(count);
  useEffect(() => {
    if (shownCount.current !== count) {
      shownCount.current = count;
      remaining.current = duration;
    }
    if (paused || remaining.current === undefined) return undefined;
    const startedAt = Date.now();
    const timer = setTimeout(() => {
      onDismiss(id);
    }, remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current = Math.max(0, (remaining.current as number) - (Date.now() - startedAt));
    };
  }, [id, count, duration, paused, onDismiss]);
  return (
    <Notice tone={item.kind} onDismiss={() => onDismiss(id)}>
      {item.text}
      {count > 1 && <span className="notice-count">×{count}</span>}
    </Notice>
  );
}
