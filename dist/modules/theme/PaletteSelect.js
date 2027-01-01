import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { reactLibHandlers } from "../../core/host.js";
import { effectiveMode, findPalette, paintPalette, paletteColors } from "./paint.js";
import { PALETTES } from "../../shared/palettes.js";
import { useSystemDark } from "./useSystemDark.js";
/** Which palette colours the swatch shows: background, surface, accent, ok. */
const SWATCH_SLOTS = [0, 1, 5, 8];
const defaultNote = (missing) => `(${missing === "dark" ? "light" : "dark"} only)`;
/** Palette button with a list of swatches: hovering or focusing previews a palette, a click or Enter applies it and calls `saveTheme`, closing discards the preview. */
export function PaletteSelect({ mode, palette, onChange, palettes = PALETTES, direction = "down", buttonLabel = "Palette: ", title = "Choose color palette (preview on hover)", listLabel = "Color palette", onlyNote = defaultNote, names = {}, }) {
    useSystemDark(); // the list shows the colours of the effective mode
    const [open, setOpen] = useState(false);
    // set when the list was opened by keyboard: the current palette then takes the focus
    const [focusList, setFocusList] = useState(false);
    const wrapper = useRef(null);
    const button = useRef(null);
    const resolved = effectiveMode(mode);
    const nameOf = (entry) => names[entry.id] ?? entry.name;
    const close = (id = palette) => {
        setOpen(false);
        paintPalette(id, mode, palettes); // discard the preview
    };
    const pick = (id) => {
        onChange(id);
        reactLibHandlers().saveTheme({ mode, palette: id });
        close(id);
        button.current?.focus();
    };
    const show = (keyboard) => {
        setFocusList(keyboard);
        setOpen(true);
    };
    const options = () => [...wrapper.current.querySelectorAll("[data-palette]")];
    const focusCurrent = () => {
        const all = options();
        (all.find((entry) => entry.getAttribute("aria-selected") === "true") ?? all[0])?.focus();
    };
    useEffect(() => {
        if (open && focusList)
            focusCurrent();
    }, [open, focusList]);
    const optionOf = (target) => target.closest("[data-palette]");
    useEffect(() => {
        if (!open)
            return undefined;
        const onClick = (event) => {
            if (!wrapper.current?.contains(event.target))
                close();
        };
        const onKey = (event) => {
            if (event.key === "Escape") {
                event.preventDefault();
                close();
                button.current?.focus();
            }
        };
        document.addEventListener("click", onClick);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("click", onClick);
            document.removeEventListener("keydown", onKey);
        };
        // everything `close` reads besides refs and state setters
    }, [open, palette, mode, palettes]);
    const preview = (event) => {
        const id = optionOf(event.target)?.dataset.palette;
        if (id)
            paintPalette(id, mode, palettes);
    };
    const onKeyDown = (event) => {
        const option = optionOf(event.target);
        if ((event.key === "Enter" || event.key === " ") && option?.dataset.palette) {
            event.preventDefault();
            pick(option.dataset.palette);
            return;
        }
        const all = options();
        const target = event.key === "ArrowDown" ? option?.nextElementSibling
            : event.key === "ArrowUp" ? option?.previousElementSibling
                : event.key === "Home" ? all[0]
                    : event.key === "End" ? all[all.length - 1]
                        : null;
        if (target instanceof HTMLElement) {
            target.focus();
            event.preventDefault();
        }
    };
    const onWrapperKeyDown = (event) => {
        if (!open)
            return;
        if (event.key === "Tab") {
            // back to the button first, so that Tab goes on from there and not from the vanishing list
            button.current?.focus();
            close();
        }
        else if (event.key === "Escape") {
            // a surrounding dialog stays open
            event.preventDefault();
            event.stopPropagation();
            close();
            button.current?.focus();
        }
    };
    const onButtonKeyDown = (event) => {
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp")
            return;
        event.preventDefault();
        if (open)
            focusCurrent();
        else
            show(true);
    };
    return (_jsxs("span", { className: "palette-select", ref: wrapper, onKeyDown: onWrapperKeyDown, children: [_jsx("button", { className: "palette-button", type: "button", ref: button, "aria-haspopup": "listbox", "aria-expanded": open, title: title, 
                // a click without pointer (detail 0) comes from Enter or Space
                onClick: (event) => (open ? close() : show(event.detail === 0)), onKeyDown: onButtonKeyDown, children: `${buttonLabel}${nameOf(findPalette(palette, palettes))} ▾` }), open ? (_jsx("div", { className: "palette-list", "data-direction": direction, role: "listbox", "aria-label": listLabel, onMouseOver: preview, onFocus: preview, onMouseLeave: () => paintPalette(palette, mode, palettes), onClick: (event) => {
                    const id = optionOf(event.target)?.dataset.palette;
                    if (id)
                        pick(id);
                }, onKeyDown: onKeyDown, children: palettes.map((entry) => {
                    const colors = paletteColors(entry, resolved, palettes);
                    return (_jsxs("div", { className: `palette-option${entry.id === palette ? " current" : ""}`, role: "option", "aria-selected": entry.id === palette, tabIndex: 0, "data-palette": entry.id, children: [_jsx("span", { className: "palette-swatch", children: SWATCH_SLOTS.map((slot) => (_jsx("i", { style: { background: colors[slot] } }, slot))) }), _jsxs("span", { children: [nameOf(entry), entry[resolved] ? null : (_jsxs("span", { className: "palette-note", children: [" ", onlyNote(resolved)] }))] })] }, entry.id));
                }) })) : null] }));
}
