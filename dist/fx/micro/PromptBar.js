import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { classes } from "../motion.js";
import { Arrow } from "./icons.js";
/** The word after the last @ before the cursor, if it is being typed. */
const OPEN_MENTION = /(^|\s)@([\p{L}\p{N}_-]*)$/u;
/** The input line of an assistant: grows with the text, completes it and offers mentions as a deck of cards. */
export function PromptBar({ label, value, onChange, onSubmit, busy, onStop, suggest, mentions = [], placeholder, children, disabled, className, }) {
    const id = useId();
    const field = useRef(null);
    const [cursor, setCursor] = useState(value.length);
    const [pick, setPick] = useState(0);
    const [closedAt, setClosedAt] = useState(null);
    const before = value.slice(0, cursor);
    const typed = OPEN_MENTION.exec(before);
    const start = typed ? typed.index + typed[1].length : -1;
    const found = typed && start !== closedAt ? mentions.filter((entry) => entry.name.toLowerCase().startsWith(typed[2].toLowerCase())).slice(0, 5) : [];
    const chosen = Math.min(pick, found.length - 1);
    const ghost = suggest && value && cursor === value.length && !found.length && !busy ? suggest(value) : "";
    const ready = value.trim() !== "" && !disabled;
    useLayoutEffect(() => {
        const element = field.current;
        element.style.height = "auto";
        element.style.height = `${element.scrollHeight}px`;
    }, [value]);
    const insert = (mention) => {
        const head = `${value.slice(0, start)}@${mention.name} `;
        onChange(head + value.slice(cursor));
        setCursor(head.length);
        setPick(0);
        const element = field.current;
        element.focus();
        // after React has written the new value
        queueMicrotask(() => element.setSelectionRange(head.length, head.length));
    };
    const send = () => {
        if (ready && !busy)
            onSubmit(value.trim());
    };
    const key = (event) => {
        if (event.nativeEvent.isComposing)
            return;
        if (found.length) {
            const move = { ArrowDown: 1, ArrowUp: -1 }[event.key];
            if (move) {
                event.preventDefault();
                setPick((chosen + move + found.length) % found.length);
            }
            else if (event.key === "Enter" || event.key === "Tab") {
                event.preventDefault();
                insert(found[chosen]);
            }
            else if (event.key === "Escape") {
                event.preventDefault();
                setClosedAt(start);
            }
            return;
        }
        if (ghost && (event.key === "Tab" || event.key === "ArrowRight") && !event.shiftKey) {
            event.preventDefault();
            onChange(value + ghost);
            setCursor(value.length + ghost.length);
        }
        else if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            send();
        }
    };
    return (_jsxs("div", { className: classes("fx-prompt", className), "data-busy": busy || undefined, "data-disabled": disabled || undefined, children: [found.length ? (_jsx("ul", { className: "fx-prompt-deck", id: id, role: "listbox", "aria-label": "Erw\u00E4hnen", children: found.map((mention, at) => (_jsxs("li", { id: `${id}-${at}`, role: "option", "aria-selected": at === chosen, onPointerDown: (event) => event.preventDefault(), onPointerEnter: () => setPick(at), onClick: () => insert(mention), children: [_jsxs("b", { children: ["@", mention.name] }), mention.note ? _jsx("small", { children: mention.note }) : null] }, mention.name))) })) : null, _jsxs("div", { className: "fx-prompt-text", children: [_jsxs("div", { className: "fx-prompt-ghost", "aria-hidden": "true", children: [_jsx("span", { children: value }), ghost ? _jsx("em", { children: ghost }) : null] }), _jsx("textarea", { ref: field, rows: 1, "aria-label": label, "aria-autocomplete": "list", "aria-controls": found.length ? id : undefined, "aria-activedescendant": found.length ? `${id}-${chosen}` : undefined, "aria-describedby": ghost ? `${id}-ghost` : undefined, placeholder: placeholder ?? label, value: value, disabled: disabled, onChange: (event) => {
                            setCursor(event.target.selectionStart);
                            setClosedAt(null);
                            setPick(0);
                            onChange(event.target.value);
                        }, onSelect: (event) => setCursor(event.currentTarget.selectionStart), onKeyDown: key }), ghost ? (_jsxs("span", { className: "fx-sr", id: `${id}-ghost`, children: ["Vorschlag: ", ghost, ". Tab \u00FCbernimmt ihn."] })) : null] }), _jsxs("div", { className: "fx-prompt-tools", children: [_jsx("span", { children: children }), _jsx("button", { type: "button", className: "fx-prompt-send fx-plain", "aria-label": busy ? "Anhalten" : "Senden", title: busy ? "Anhalten" : "Senden", disabled: busy ? !onStop : !ready, onClick: busy ? onStop : send, children: busy ? _jsx("i", {}) : _jsx(Arrow, {}) })] })] }));
}
