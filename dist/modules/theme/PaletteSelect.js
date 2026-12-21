import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { reactLibHandlers } from "../../core/host.js";
import { effectiveMode, findPalette, paintPalette, paletteColors } from "./paint.js";
import { PALETTES } from "./palettes.js";
import { useSystemDark } from "./useSystemDark.js";
/** Which palette colours the swatch shows: background, surface, accent, ok. */
const SWATCH_SLOTS = [0, 1, 5, 8];
const defaultNote = (missing) => `(${missing === "dark" ? "light" : "dark"} only)`;
/** Palette button with a list of swatches: hovering or focusing previews a palette, a click or Enter applies it and calls `saveTheme`, closing discards the preview. */
export function PaletteSelect({ mode, palette, onChange, palettes = PALETTES, direction = "down", buttonLabel = "Palette: ", title = "Choose color palette (preview on hover)", listLabel = "Color palette", onlyNote = defaultNote, names = {}, }) {
    useSystemDark(); // the list shows the colours of the effective mode
    const [open, setOpen] = useState(false);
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
    };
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
    });
    const preview = (event) => {
        const id = optionOf(event.target)?.dataset.palette;
        if (id)
            paintPalette(id, mode, palettes);
    };
    const onKeyDown = (event) => {
        const option = optionOf(event.target);
        if (event.key === "Enter" && option?.dataset.palette)
            pick(option.dataset.palette);
        const sibling = event.key === "ArrowDown"
            ? option?.nextElementSibling
            : event.key === "ArrowUp"
                ? option?.previousElementSibling
                : null;
        if (sibling instanceof HTMLElement) {
            sibling.focus();
            event.preventDefault();
        }
    };
    return (_jsxs("span", { className: "palette-select", ref: wrapper, children: [_jsx("button", { className: "palette-button", type: "button", ref: button, "aria-haspopup": "listbox", "aria-expanded": open, title: title, onClick: () => (open ? close() : setOpen(true)), children: `${buttonLabel}${nameOf(findPalette(palette, palettes))} ▾` }), open ? (_jsx("div", { className: "palette-list", "data-direction": direction, role: "listbox", "aria-label": listLabel, onMouseOver: preview, onFocus: preview, onMouseLeave: () => paintPalette(palette, mode, palettes), onClick: (event) => {
                    const id = optionOf(event.target)?.dataset.palette;
                    if (id)
                        pick(id);
                }, onKeyDown: onKeyDown, children: palettes.map((entry) => {
                    const colors = paletteColors(entry, resolved, palettes);
                    return (_jsxs("div", { className: `palette-option${entry.id === palette ? " current" : ""}`, role: "option", "aria-selected": entry.id === palette, tabIndex: 0, "data-palette": entry.id, children: [_jsx("span", { className: "palette-swatch", children: SWATCH_SLOTS.map((slot) => (_jsx("i", { style: { background: colors[slot] } }, slot))) }), _jsxs("span", { children: [nameOf(entry), entry[resolved] ? null : (_jsxs("span", { className: "palette-note", children: [" ", onlyNote(resolved)] }))] })] }, entry.id));
                }) })) : null] }));
}
