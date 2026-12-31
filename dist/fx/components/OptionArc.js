import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useId, useRef } from "react";
import { classes } from "../motion.js";
/** Pointer travel for one step, in px. */
const STEP_PX = 34;
/** A list bent along an arc: the chosen entry sits in the middle. Drag, scroll, tap or use the arrow keys. */
export function OptionArc({ label, options, value, onChange, className }) {
    const ref = useRef(null);
    const drag = useRef(null);
    const id = useId();
    const at = Math.max(0, options.findIndex((option) => option.id === value));
    const step = (by) => {
        const next = options[Math.min(options.length - 1, Math.max(0, at + by))];
        if (next && next.id !== value)
            onChange(next.id);
    };
    const stepRef = useRef(step);
    stepRef.current = step;
    // React listens passively, which could not keep the page from scrolling along
    useEffect(() => {
        const element = ref.current;
        const wheel = (event) => {
            event.preventDefault();
            stepRef.current(Math.sign(event.deltaY));
        };
        element.addEventListener("wheel", wheel, { passive: false });
        return () => element.removeEventListener("wheel", wheel);
    }, []);
    const keys = (event) => {
        const by = { ArrowUp: -1, ArrowDown: 1, Home: -options.length, End: options.length }[event.key];
        if (by === undefined)
            return;
        event.preventDefault();
        step(by);
    };
    const move = (event) => {
        if (drag.current === null)
            return;
        const steps = Math.trunc((drag.current - event.clientY) / STEP_PX);
        if (!steps)
            return;
        drag.current = event.clientY;
        step(steps);
    };
    return (_jsx("ul", { ref: ref, className: classes("fx-arc", className), role: "listbox", tabIndex: 0, "aria-label": label, "aria-activedescendant": options.length ? `${id}-${at}` : undefined, onKeyDown: keys, onPointerDown: (event) => {
            drag.current = event.clientY;
        }, onPointerMove: move, onPointerUp: () => {
            drag.current = null;
        }, onPointerCancel: () => {
            drag.current = null;
        }, onPointerLeave: () => {
            drag.current = null;
        }, children: options.map((option, index) => (_jsx("li", { id: `${id}-${index}`, role: "option", "aria-selected": index === at, style: { "--fx-o": index - at, "--fx-abs": Math.abs(index - at) }, onClick: () => step(index - at), children: option.label }, option.id))) }));
}
