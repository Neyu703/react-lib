import { useCallback, useEffect, useRef, useState } from "react";
import { isoWeekOf, mondayOfIsoWeek } from "./shared/dates.js";
import { CALENDAR_ROOM, CalendarPopover } from "./CalendarPopover.js";
import { CalendarToggleButton } from "./CalendarToggleButton.js";
import { useDismiss } from "./useDismiss.js";

const WEEK_TEXT = /^\s*(?:KW\s*)?(\d{1,2})\s*[/.\-\s]\s*(\d{4})\s*$/i;

/** "2026-W07" → "KW 07/2026"; "" for anything else. */
export function formatWeek(value: string): string {
  const match = /^(\d{4})-W(\d{2})$/.exec(value);
  return match ? `KW ${match[2]}/${match[1]}` : "";
}

/** "KW 7/2026", "7/2026" or "07.2026" → "2026-W07"; "" when that ISO week does not exist (week 53 only in long years). */
export function parseWeek(text: string): string {
  const match = WEEK_TEXT.exec(text);
  if (!match) return "";
  const value = `${match[2]}-W${String(match[1]).padStart(2, "0")}`;
  return Number(match[1]) >= 1 && isoWeekOf(mondayOfIsoWeek(value)) === value ? value : "";
}

interface WeekFieldProps {
  value: string;
  onChange: (value: string) => void;
  id?: string;
  min?: string;
  required?: boolean;
  disabled?: boolean;
}

/** Text input for "KW 12/2026" plus a calendar popover where a click on any day picks its week (replaces `<input type="week">`).
 *  Value is the ISO week "yyyy-Www" or "". Looks like DateField. */
export function WeekField({ value, onChange, id, min, required, disabled }: WeekFieldProps) {
  const [text, setText] = useState(formatWeek(value));
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const rootRef = useRef<HTMLSpanElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => setText(formatWeek(value)), [value]);

  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, close, rootRef, popoverRef);

  const toggle = (): void => {
    if (!open && rootRef.current) {
      const rect = rootRef.current.getBoundingClientRect();
      setPosition({
        top: Math.max(8, Math.min(rect.bottom + 6, window.innerHeight - CALENDAR_ROOM)),
        left: Math.min(rect.left, window.innerWidth - 260),
      });
    }
    setOpen(!open);
  };
  const choose = (iso: string): void => {
    onChange(iso ? isoWeekOf(iso) : "");
    setOpen(false);
  };
  const commit = (raw: string): void => {
    const week = parseWeek(raw);
    if (week) {
      if (week !== value) onChange(week);
      setText(formatWeek(week));
    } else if (raw.trim() === "") {
      if (value) onChange("");
      setText("");
    } else setText(formatWeek(value));
  };

  return (
    <span
      className="date-field"
      ref={rootRef}
    >
      <input
        type="text"
        id={id}
        required={required}
        disabled={disabled}
        placeholder="KW 12/2026"
        maxLength={10}
        autoComplete="off"
        value={text}
        // only once a whole year is typed, so the field does not flash red while typing
        aria-invalid={/\d{4}\s*$/.test(text) && !parseWeek(text)}
        onChange={(event) => {
          setText(event.target.value);
          const week = parseWeek(event.target.value);
          if (week && /\d{4}\s*$/.test(event.target.value)) onChange(week);
        }}
        onBlur={(event) => commit(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" && event.altKey) {
            event.preventDefault();
            toggle();
          }
        }}
      />
      <CalendarToggleButton
        open={open}
        disabled={disabled}
        onClick={toggle}
      />
      {open ? (
        <CalendarPopover
          popoverRef={popoverRef}
          position={position}
          value={value ? mondayOfIsoWeek(value) : ""}
          min={min ? mondayOfIsoWeek(min) : undefined}
          required={required}
          weekly
          label="Woche wählen"
          onPick={choose}
        />
      ) : null}
    </span>
  );
}
