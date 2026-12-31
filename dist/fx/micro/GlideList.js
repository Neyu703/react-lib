import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useState } from "react";
import { classes } from "../motion.js";
import { Check } from "./icons.js";
/** A list to pick one from, whose highlight glides to whatever you point at or walk to with the arrow keys. */
export function GlideList({ label, options, value, onChange, className }) {
    const id = useId();
    const chosen = options.findIndex(([key]) => key === value);
    const [at, setAt] = useState(null);
    const active = at ?? Math.max(0, chosen);
    const key = (event) => {
        const last = options.length - 1;
        const next = { ArrowDown: Math.min(last, active + 1), ArrowUp: Math.max(0, active - 1), Home: 0, End: last }[event.key];
        if (next !== undefined) {
            event.preventDefault();
            setAt(next);
        }
        else if (event.key === " " || event.key === "Enter") {
            event.preventDefault();
            const option = options[active];
            if (option)
                onChange(option[0]);
        }
    };
    return (_jsxs("div", { className: classes("fx-glide", className), role: "listbox", tabIndex: 0, "aria-label": label, "aria-activedescendant": options.length ? `${id}-${active}` : undefined, "data-pointed": at === null ? undefined : true, style: { "--fx-at": active }, onKeyDown: key, onPointerLeave: () => setAt(null), onBlur: () => setAt(null), children: [options.length ? _jsx("span", { className: "fx-glide-light", "aria-hidden": "true" }) : null, options.map(([option, content, hint], index) => (_jsxs("div", { id: `${id}-${index}`, role: "option", "aria-selected": index === chosen, "data-active": index === active || undefined, onPointerEnter: () => setAt(index), onClick: () => onChange(option), children: [_jsx("span", { children: content }), hint ? _jsx("small", { children: hint }) : null, _jsx("i", { "aria-hidden": "true", children: index === chosen ? _jsx(Check, {}) : null })] }, option)))] }));
}
