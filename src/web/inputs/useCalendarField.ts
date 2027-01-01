import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { CALENDAR_ROOM, popoverPosition } from "./CalendarPopover.js";
import { useDismiss } from "../hooks/useDismiss.js";

interface Options {
  value: string;
  onChange: (value: string) => void;
  /** The value as the text of the input. */
  format: (value: string) => string;
  /** Typed text as a value; "" when it is none. */
  parse: (text: string) => string;
}

/** What DateField and WeekField share: the typed text that follows `value`, and the calendar popover. */
export function useCalendarField({ value, onChange, format, parse }: Options) {
  const [text, setText] = useState(format(value));
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const rootRef = useRef<HTMLSpanElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => setText(format(value)), [value]);

  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, close, rootRef, popoverRef);

  const toggle = (): void => {
    if (!open && rootRef.current) setPosition(popoverPosition(rootRef.current, 260, CALENDAR_ROOM));
    setOpen(!open);
  };
  /** Takes what was typed when the input is left, or goes back to the value. */
  const commit = (raw: string): void => {
    const next = parse(raw);
    if (next) {
      if (next !== value) onChange(next);
      setText(format(next));
    } else if (raw.trim() === "") {
      if (value) onChange("");
      setText("");
    } else setText(format(value));
  };
  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === "ArrowDown" && event.altKey) {
      event.preventDefault();
      toggle();
    }
  };

  return { text, setText, open, close, position, rootRef, popoverRef, toggle, commit, onKeyDown };
}
