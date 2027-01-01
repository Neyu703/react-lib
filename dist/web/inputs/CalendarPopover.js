import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { addDays, isoWeekOf, MONTH_NAMES, mondayOf, pad, parseIso, toIso, WEEKDAY_SHORT } from "../../shared/dates.js";
import { useFocusScope } from "../hooks/useFocusScope.js";
/** Height the open calendar needs below its top edge: 333px (six weeks) plus an 8px margin. */
export const CALENDAR_ROOM = 341;
/** Just below `anchor`, moved up or left so that a popover of this size stays inside the window. */
export function popoverPosition(anchor, width, height) {
    const rect = anchor.getBoundingClientRect();
    return {
        top: Math.max(8, Math.min(rect.bottom + 6, window.innerHeight - height)),
        left: Math.min(rect.left, window.innerWidth - width),
    };
}
const isoOf = (year, month, day) => `${year}-${pad(month + 1)}-${pad(day)}`;
/** The same day-of-month `months` later, or the last day of that month when it is shorter. */
function addMonths(iso, months) {
    const date = parseIso(iso);
    const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
    const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
    target.setDate(Math.min(date.getDate(), last));
    return toIso(target);
}
const longDate = (iso) => parseIso(iso).toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
/** Where the focus goes for a key in the day grid; null for keys that do nothing there. */
function stepOf(key, shift, cursor) {
    switch (key) {
        case "ArrowLeft": return addDays(cursor, -1);
        case "ArrowRight": return addDays(cursor, 1);
        case "ArrowUp": return addDays(cursor, -7);
        case "ArrowDown": return addDays(cursor, 7);
        case "Home": return mondayOf(cursor);
        case "End": return addDays(mondayOf(cursor), 6);
        case "PageUp": return addMonths(cursor, shift ? -12 : -1);
        case "PageDown": return addMonths(cursor, shift ? 12 : 1);
        default: return null;
    }
}
/** Month calendar in a popover (shared by DateField and WeekField). It starts on the month of `value` each time it opens. */
export function CalendarPopover({ popoverRef, position, value, min, required, weekly, label, onPick, }) {
    const today = toIso(new Date());
    const before = (iso) => min !== undefined && min !== "" && iso < min;
    /** Keeps the tab stop on a day that can be picked: days before `min` are disabled. */
    const reachable = (iso) => (before(iso) && min ? min : iso);
    // The day with the tab stop; the month shown follows it. Starts on the value (else today) and moves with the arrow keys.
    const [cursor, setCursor] = useState(() => reachable(value || today));
    const focusCursor = useRef(false);
    const shown = { year: Number(cursor.slice(0, 4)), month: Number(cursor.slice(5, 7)) - 1 };
    const shiftMonth = (offset) => setCursor(reachable(addMonths(cursor, offset)));
    const cursorDay = () => popoverRef.current?.querySelector('.calendar-day[tabindex="0"]');
    useFocusScope(popoverRef, cursorDay);
    useEffect(() => {
        if (!focusCursor.current)
            return;
        focusCursor.current = false;
        cursorDay()?.focus();
    }, [cursor, popoverRef]);
    const onGridKeyDown = (event) => {
        const next = stepOf(event.key, event.shiftKey, cursor);
        if (next === null)
            return;
        event.preventDefault();
        focusCursor.current = true;
        setCursor(reachable(next));
    };
    const firstWeekday = (new Date(shown.year, shown.month, 1).getDay() + 6) % 7;
    const dayCount = new Date(shown.year, shown.month + 1, 0).getDate();
    const selectedWeek = weekly && value ? isoWeekOf(value) : "";
    return (_jsxs("div", { ref: popoverRef, className: "calendar-popover", role: "dialog", "aria-label": label, style: position, children: [_jsxs("div", { className: "calendar-head", children: [_jsx("button", { type: "button", "aria-label": "Vorheriger Monat", onClick: () => shiftMonth(-1), children: "\u2039" }), _jsxs("strong", { "aria-live": "polite", children: [MONTH_NAMES[shown.month], " ", shown.year] }), _jsx("button", { type: "button", "aria-label": "N\u00E4chster Monat", onClick: () => shiftMonth(1), children: "\u203A" })] }), _jsxs("div", { className: "calendar-grid", onKeyDown: onGridKeyDown, children: [WEEKDAY_SHORT.map((name) => (_jsx("span", { className: "calendar-weekday", children: name }, name))), Array.from({ length: firstWeekday }, (_, index) => (_jsx("span", {}, `gap-${index}`))), Array.from({ length: dayCount }, (_, index) => {
                        const iso = isoOf(shown.year, shown.month, index + 1);
                        const selected = weekly
                            ? selectedWeek !== "" && isoWeekOf(iso) === selectedWeek
                            : iso === value;
                        return (_jsx("button", { type: "button", disabled: before(iso), tabIndex: iso === cursor ? 0 : -1, "aria-description": longDate(iso), "aria-pressed": selected, "aria-current": iso === today ? "date" : undefined, className: `calendar-day${selected ? " selected" : ""}${iso === today ? " today" : ""}`, onClick: () => onPick(iso), children: index + 1 }, iso));
                    })] }), _jsxs("div", { className: "calendar-foot", children: [!required ? (_jsx("button", { type: "button", onClick: () => onPick(""), children: "L\u00F6schen" })) : (_jsx("span", {})), _jsx("button", { type: "button", disabled: before(today), onClick: () => onPick(today), children: weekly ? "Diese Woche" : "Heute" })] })] }));
}
