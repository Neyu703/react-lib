import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useReactLibDispatch } from "../../core/hooks.js";
import { motionMs } from "../../web/hooks/useFlip.js";
import { Notice } from "./Notice.js";
import type { FeedbackItem, NoticeStackProps } from "./types.js";

/** Reading time for `autoHideMs: "auto"`: 60 ms per character, at least 4 and at most 10 seconds. */
export function autoHideDuration(text: string): number {
  return Math.min(10_000, Math.max(4_000, text.length * 60));
}

/**
 * Renders a list of messages in order; renders nothing while the list is empty. While the pointer is over the stack or
 * the focus is inside it, the auto-hide timers pause and later continue with the remaining time.
 *
 * With `countdown` (the toasts), a message fades and rises in when it appears, and one that closes itself shows a
 * shrinking line instead of the close button.
 */
export function NoticeStack({ items, dismissAction, className, maxVisible, countdown = false, moves = 0 }: NoticeStackProps) {
  const dispatch = useReactLibDispatch();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [seenMoves, setSeenMoves] = useState(moves);
  // An emptied or moved stack can lose the pointer and the focus without a leave or blur event, so both flags are cleared here.
  if (seenMoves !== moves || (items.length === 0 && (hovered || focused))) {
    setSeenMoves(moves);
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
      onMouseMove={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      {visible.map((item) => (
        <TimedNotice key={item.id} item={item} paused={hovered || focused} countdown={countdown} onDismiss={dismiss} />
      ))}
    </div>
  );
}

interface TimedNoticeProps {
  item: FeedbackItem;
  paused: boolean;
  countdown: boolean;
  onDismiss: (id: number) => void;
}

/** One message; with `autoHideMs` it calls `onDismiss` once that time has passed outside of pauses. */
function TimedNotice({ item, paused, countdown, onDismiss }: TimedNoticeProps) {
  const { id, text, autoHideMs, count = 1 } = item;
  const duration = autoHideMs === "auto" ? autoHideDuration(text) : autoHideMs;
  const remaining = useRef(duration);
  const shownCount = useRef(count);
  const line = useRef<HTMLSpanElement>(null);
  const notice = useRef<HTMLDivElement>(null);
  // Scripted and only on mount: a CSS animation would replay whenever the stack moves into another dialog
  useLayoutEffect(() => {
    const entranceMs = countdown ? motionMs() : 0;
    if (entranceMs === 0) return;
    notice.current?.animate?.(
      [
        { opacity: 0, transform: "translateY(8px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: entranceMs, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
    );
  }, []);
  const closesItself = countdown && duration !== undefined;
  useEffect(() => {
    if (shownCount.current !== count) {
      shownCount.current = count;
      remaining.current = duration;
    }
    if (remaining.current === undefined) return undefined;
    // The timer is the source of truth; the line only mirrors it. A scripted animation also survives a move of the stack.
    const bar = line.current;
    const left = `scaleX(${remaining.current / Math.max(1, duration as number)})`;
    if (bar) bar.style.transform = left;
    if (paused) return undefined;
    const shrinking = bar?.animate?.([{ transform: left }, { transform: "scaleX(0)" }], {
      duration: remaining.current,
      fill: "forwards",
    });
    const startedAt = Date.now();
    const timer = setTimeout(() => {
      onDismiss(id);
    }, remaining.current);
    return () => {
      clearTimeout(timer);
      shrinking?.cancel();
      remaining.current = Math.max(0, (remaining.current as number) - (Date.now() - startedAt));
    };
  }, [id, count, duration, paused, onDismiss]);
  return (
    <Notice
      ref={notice}
      tone={item.kind}
      className={closesItself ? "notice-timed" : undefined}
      onDismiss={closesItself ? undefined : () => onDismiss(id)}
    >
      {item.text}
      {count > 1 && <span className="notice-count">×{count}</span>}
      {closesItself && <span ref={line} className="notice-timer" aria-hidden="true" />}
    </Notice>
  );
}
