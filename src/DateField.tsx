import { useCallback, useEffect, useRef, useState } from "react";
import { CALENDAR_ROOM, CalendarPopover } from "./CalendarPopover.js";
import { CalendarToggleButton } from "./CalendarToggleButton.js";
import { useDismiss } from "./useDismiss.js";
import { autoDateText, completeDateText } from "./dateTyping.js";

const pad = (value: number): string => String(value).padStart(2, "0");

const toIso = (year: number, month: number, day: number): string =>
  `${year}-${pad(month + 1)}-${pad(day)}`;

/** "2026-03-07" → "07.03.2026"; "" for anything else. */
export function formatDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return match ? `${match[3]}.${match[2]}.${match[1]}` : "";
}

/** "7.3.2026" or "07.03.2026" → "2026-03-07"; "" when not a real calendar date. */
export function parseDate(text: string): string {
  const match = /^\s*(\d{1,2})\.(\d{1,2})\.(\d{4})\s*$/.exec(text);
  if (!match) return "";
  const [day, month, year] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const probe = new Date(year, month - 1, day);
  return probe.getFullYear() === year && probe.getMonth() === month - 1 && probe.getDate() === day
    ? toIso(year, month - 1, day)
    : "";
}

interface DateFieldProps {
  value: string;
  onChange: (value: string) => void;
  id?: string;
  min?: string;
  required?: boolean;
  disabled?: boolean;
}

/** Text input for TT.MM.JJJJ plus a calendar popover (replaces the native date picker). Value is ISO yyyy-mm-dd or "". */
export function DateField({ value, onChange, id, min, required, disabled }: DateFieldProps) {
  const [text, setText] = useState(formatDate(value));
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const rootRef = useRef<HTMLSpanElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => setText(formatDate(value)), [value]);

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
    onChange(iso);
    setOpen(false);
  };
  const commit = (raw: string): void => {
    const iso = parseDate(completeDateText(raw));
    if (iso) {
      if (iso !== value) onChange(iso);
      setText(formatDate(iso));
    } else if (raw.trim() === "") {
      if (value) onChange("");
      setText("");
    } else setText(formatDate(value));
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
        inputMode="numeric"
        placeholder="TT.MM.JJJJ"
        maxLength={10}
        autoComplete="off"
        value={text}
        aria-invalid={text.length === 10 && !parseDate(text)}
        onChange={(event) => {
          const raw = event.target.value;
          const next = raw.length < text.length ? raw.replace(/[^\d.]/g, "") : autoDateText(raw); // deleting must not bring the dot back
          setText(next);
          const iso = parseDate(next);
          if (iso && next.length === 10) onChange(iso);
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
          value={value}
          min={min}
          required={required}
          label="Datum wählen"
          onPick={choose}
        />
      ) : null}
    </span>
  );
}
