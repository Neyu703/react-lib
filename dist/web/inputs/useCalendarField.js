import { useCallback, useEffect, useRef, useState } from "react";
import { CALENDAR_ROOM, popoverPosition } from "./CalendarPopover.js";
import { useDismiss } from "../hooks/useDismiss.js";
/** What DateField and WeekField share: the typed text that follows `value`, and the calendar popover. */
export function useCalendarField({ value, onChange, format, parse }) {
    const [text, setText] = useState(format(value));
    const [open, setOpen] = useState(false);
    const [position, setPosition] = useState({ top: 0, left: 0 });
    const rootRef = useRef(null);
    const popoverRef = useRef(null);
    useEffect(() => setText(format(value)), [value]);
    const close = useCallback(() => setOpen(false), []);
    useDismiss(open, close, rootRef, popoverRef);
    const toggle = () => {
        if (!open && rootRef.current)
            setPosition(popoverPosition(rootRef.current, 260, CALENDAR_ROOM));
        setOpen(!open);
    };
    /** Takes what was typed when the input is left, or goes back to the value. */
    const commit = (raw) => {
        const next = parse(raw);
        if (next) {
            if (next !== value)
                onChange(next);
            setText(format(next));
        }
        else if (raw.trim() === "") {
            if (value)
                onChange("");
            setText("");
        }
        else
            setText(format(value));
    };
    const onKeyDown = (event) => {
        if (event.key === "ArrowDown" && event.altKey) {
            event.preventDefault();
            toggle();
        }
    };
    return { text, setText, open, close, position, rootRef, popoverRef, toggle, commit, onKeyDown };
}
