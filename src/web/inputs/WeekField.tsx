import { isoWeekOf, mondayOfIsoWeek, pad } from "../../shared/dates.js";
import { CalendarPopover } from "./CalendarPopover.js";
import { CalendarToggleButton } from "./CalendarToggleButton.js";
import { useCalendarField } from "./useCalendarField.js";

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
  const value = `${match[2]}-W${pad(Number(match[1]))}`;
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
  const { text, setText, open, close, position, rootRef, popoverRef, toggle, commit, onKeyDown } = useCalendarField({
    value,
    onChange,
    format: formatWeek,
    parse: parseWeek,
  });
  const choose = (iso: string): void => {
    onChange(iso ? isoWeekOf(iso) : "");
    close();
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
        onKeyDown={onKeyDown}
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
