import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { CalendarPopover } from "./CalendarPopover.js";
import { CalendarToggleButton } from "./CalendarToggleButton.js";
import { autoDateText, completeDateText } from "./dateTyping.js";
import { formatDate as dotted, toIso } from "../../shared/dates.js";
import { useCalendarField } from "./useCalendarField.js";
const ISO = /^\d{4}-\d{2}-\d{2}$/;
/** "2026-03-07" → "07.03.2026"; "" for anything else. */
export function formatDate(iso) {
    return ISO.test(iso) ? dotted(iso) : "";
}
/** "7.3.2026" or "07.03.2026" → "2026-03-07"; "" when not a real calendar date. */
export function parseDate(text) {
    const match = /^\s*(\d{1,2})\.(\d{1,2})\.(\d{4})\s*$/.exec(text);
    if (!match)
        return "";
    const [day, month, year] = [Number(match[1]), Number(match[2]), Number(match[3])];
    const probe = new Date(year, month - 1, day);
    return probe.getFullYear() === year && probe.getMonth() === month - 1 && probe.getDate() === day
        ? toIso(probe)
        : "";
}
/** Text input for TT.MM.JJJJ plus a calendar popover (replaces the native date picker). Value is ISO yyyy-mm-dd or "". */
export function DateField({ value, onChange, id, min, required, disabled }) {
    const { text, setText, open, close, position, rootRef, popoverRef, toggle, commit, onKeyDown } = useCalendarField({
        value,
        onChange,
        format: formatDate,
        parse: (raw) => parseDate(completeDateText(raw)),
    });
    const choose = (iso) => {
        onChange(iso);
        close();
    };
    return (_jsxs("span", { className: "date-field", ref: rootRef, children: [_jsx("input", { type: "text", id: id, required: required, disabled: disabled, inputMode: "numeric", placeholder: "TT.MM.JJJJ", maxLength: 10, autoComplete: "off", value: text, "aria-invalid": text.length === 10 && !parseDate(text), onChange: (event) => {
                    const raw = event.target.value;
                    const next = raw.length < text.length ? raw.replace(/[^\d.]/g, "") : autoDateText(raw); // deleting must not bring the dot back
                    setText(next);
                    const iso = parseDate(next);
                    if (iso && next.length === 10)
                        onChange(iso);
                }, onBlur: (event) => commit(event.target.value), onKeyDown: onKeyDown }), _jsx(CalendarToggleButton, { open: open, disabled: disabled, onClick: toggle }), open ? (_jsx(CalendarPopover, { popoverRef: popoverRef, position: position, value: value, min: min, required: required, label: "Datum w\u00E4hlen", onPick: choose })) : null] }));
}
