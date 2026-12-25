import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useLayoutEffect, useRef, useState, } from "react";
import { PRESETS, HEX, hexToHsv, hsvToHex, clamp } from "./colors.js";
import { customColorsSet } from "./slice.js";
import { reactLibHandlers } from "../../core/host.js";
import { useReactLibDispatch, useReactLibSelector } from "../../core/hooks.js";
// Load and save answers may arrive out of order: an older answer must never overwrite a newer one in the shared list.
let issuedRequests = 0;
let appliedRequest = 0;
const applyIfNewest = (request, apply) => {
    if (request <= appliedRequest)
        return;
    appliedRequest = request;
    apply();
};
/** Direction of an arrow key as [right, up]. */
const ARROWS = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, 1],
    ArrowDown: [0, -1],
};
/** Swatch button that opens a palette popover: preset grid, own saved colours (custom_colors.json in the data folder),
 *  a mixer (area plus hue slider) and a hex input. onChange fires on release, not on every drag step. */
export function ColorField({ value, onChange, id, name, ariaLabel }) {
    const [open, setOpen] = useState(false);
    const [mixing, setMixing] = useState(false);
    const [hex, setHex] = useState(value);
    const [hsv, setHsv] = useState(() => hexToHsv(value));
    const dispatch = useReactLibDispatch();
    const custom = useReactLibSelector((state) => state.colorField.customColors);
    const [position, setPosition] = useState({ top: 0, left: 0 });
    const buttonRef = useRef(null);
    const popoverRef = useRef(null);
    useEffect(() => {
        setHex(value);
        setHsv((current) => (hsvToHex(current) === value.toLowerCase() ? current : hexToHsv(value)));
    }, [value]);
    useEffect(() => {
        if (!open)
            return undefined;
        const request = ++issuedRequests;
        reactLibHandlers()
            .loadCustomColors()
            .then((colors) => applyIfNewest(request, () => dispatch(customColorsSet(colors))))
            .catch(() => undefined);
        const close = (event) => {
            if (!popoverRef.current?.contains(event.target) &&
                !buttonRef.current?.contains(event.target))
                setOpen(false);
        };
        const onKey = (event) => {
            if (event.key === "Escape") {
                event.preventDefault(); // a native modal <dialog> would close despite stopPropagation
                event.stopPropagation();
                setOpen(false);
                buttonRef.current?.focus();
            }
        };
        document.addEventListener("pointerdown", close);
        document.addEventListener("keydown", onKey, true);
        return () => {
            document.removeEventListener("pointerdown", close);
            document.removeEventListener("keydown", onKey, true);
        };
    }, [open, dispatch]);
    // keep the popover inside the window when the mixer or a second row of own colours makes it larger
    useLayoutEffect(() => {
        const popover = popoverRef.current;
        if (!popover)
            return;
        // layout sizes, not the rectangle: a running entrance scale must not falsify them
        const { offsetWidth, offsetHeight } = popover;
        setPosition((current) => {
            const top = Math.min(current.top, Math.max(8, window.innerHeight - 8 - offsetHeight));
            const left = Math.min(current.left, Math.max(8, window.innerWidth - 8 - offsetWidth));
            return top === current.top && left === current.left ? current : { top, left };
        });
    }, [open, mixing, custom.length]);
    const toggle = () => {
        if (!open && buttonRef.current) {
            const rect = buttonRef.current.getBoundingClientRect();
            setPosition({ top: rect.bottom + 6, left: Math.min(rect.left, window.innerWidth - 240) });
        }
        setOpen(!open);
    };
    const pick = (color) => {
        onChange(color.toLowerCase());
        setHex(color.toLowerCase());
        setHsv(hexToHsv(color));
    };
    const typeHex = (text) => {
        const next = text.startsWith("#") ? text : `#${text}`;
        setHex(next);
        if (HEX.test(next))
            pick(next);
    };
    const saveCustom = (colors) => {
        const request = ++issuedRequests;
        reactLibHandlers()
            .saveCustomColors(colors)
            .then((saved) => applyIfNewest(request, () => dispatch(customColorsSet(saved))))
            .catch(() => undefined);
    };
    const current = HEX.test(hex) ? hex.toLowerCase() : value.toLowerCase();
    const drag = (apply) => {
        const update = (event, release) => {
            const rect = event.currentTarget.getBoundingClientRect();
            const next = apply(clamp((event.clientX - rect.left) / rect.width), clamp((event.clientY - rect.top) / rect.height));
            setHsv(next);
            setHex(hsvToHex(next));
            if (release)
                onChange(hsvToHex(next));
        };
        return {
            onPointerDown: (event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                update(event, false);
            },
            onPointerMove: (event) => {
                if (event.currentTarget.hasPointerCapture(event.pointerId))
                    update(event, false);
            },
            onPointerUp: (event) => update(event, true),
        };
    };
    const mix = (next) => {
        setHsv(next);
        setHex(hsvToHex(next));
        onChange(hsvToHex(next));
    };
    const areaKey = (event) => {
        const [dx, dy] = ARROWS[event.key] ?? [0, 0];
        if (!dx && !dy)
            return;
        event.preventDefault();
        mix([hsv[0], clamp(hsv[1] + dx / 100), clamp(hsv[2] + dy / 100)]);
    };
    const hueKey = (event) => {
        const [dx, dy] = ARROWS[event.key] ?? [0, 0];
        if (!dx && !dy)
            return;
        event.preventDefault();
        mix([Math.min(360, Math.max(0, hsv[0] + (dx + dy) * (event.shiftKey ? 10 : 1))), hsv[1], hsv[2]]);
    };
    const areaHandlers = drag((x, y) => [hsv[0], x, 1 - y]);
    const hueHandlers = drag((x) => [x * 360, hsv[1], hsv[2]]);
    return (_jsxs("span", { className: "color-field", children: [_jsx("button", { type: "button", ref: buttonRef, id: id, "data-name": name, className: "color-swatch", style: { background: value }, "aria-label": ariaLabel ?? "Farbe wählen", "aria-haspopup": "dialog", "aria-expanded": open, onClick: toggle }), open ? (_jsxs("div", { ref: popoverRef, className: "color-popover", role: "dialog", "aria-label": "Farbe w\u00E4hlen", style: position, onClick: (event) => event.preventDefault() /* inside a <label>, a click on plain areas would otherwise re-click the swatch and close the popover */, children: [_jsx("div", { className: "color-presets", children: PRESETS.map((color, index) => (_jsx("button", { type: "button", className: `color-preset${color === value.toLowerCase() ? " on" : ""}`, style: { background: color }, "aria-label": color, "aria-pressed": color === value.toLowerCase(), onClick: () => pick(color) }, `${color}-${index}`))) }), _jsxs("div", { className: "color-custom", children: [custom.map((color) => (_jsxs("span", { className: "color-custom-item", children: [_jsx("button", { type: "button", className: `color-preset${color === value.toLowerCase() ? " on" : ""}`, style: { background: color }, "aria-label": `Eigene Farbe ${color}`, title: color, "aria-pressed": color === value.toLowerCase(), onClick: () => pick(color) }), _jsx("button", { type: "button", className: "color-custom-remove", "aria-label": `${color} entfernen`, title: "Entfernen", onClick: () => saveCustom(custom.filter((entry) => entry !== color)), children: "\u00D7" })] }, color))), _jsx("button", { type: "button", className: "color-preset color-add", "aria-label": "Eigene Farbe mischen", title: "Eigene Farbe mischen", "aria-expanded": mixing, onClick: () => setMixing(!mixing), children: "+" })] }), mixing ? (_jsxs("div", { className: "color-mixer", children: [_jsxs("div", { className: "color-mixer-top", children: [_jsx("span", { className: "color-mixer-preview", style: { background: current } }), _jsx("div", { className: "color-area", style: { backgroundColor: `hsl(${hsv[0]}, 100%, 50%)` }, role: "slider", tabIndex: 0, "aria-label": "S\u00E4ttigung und Helligkeit", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": Math.round(hsv[1] * 100), "aria-valuetext": `Sättigung ${Math.round(hsv[1] * 100)} %, Helligkeit ${Math.round(hsv[2] * 100)} %`, onKeyDown: areaKey, ...areaHandlers, children: _jsx("i", { style: { left: `${hsv[1] * 100}%`, top: `${(1 - hsv[2]) * 100}%` } }) })] }), _jsx("div", { className: "color-hue", role: "slider", tabIndex: 0, "aria-label": "Farbton", "aria-valuemin": 0, "aria-valuemax": 360, "aria-valuenow": Math.round(hsv[0]), onKeyDown: hueKey, ...hueHandlers, children: _jsx("i", { style: { left: `${(hsv[0] / 360) * 100}%` } }) })] })) : null, _jsxs("div", { className: "color-hex-row", children: [_jsx("span", { className: "color-preview", style: { background: current } }), _jsx("input", { type: "text", className: "color-hex", value: hex, maxLength: 7, spellCheck: false, "aria-label": "Hex-Wert", "aria-invalid": !HEX.test(hex), onChange: (event) => typeHex(event.target.value) }), _jsx("button", { type: "button", className: "color-save", disabled: custom.includes(current), title: "Diese Farbe unter \u201EEigene\u201C speichern", onClick: () => saveCustom([current, ...custom]), children: "Speichern" })] })] })) : null] }));
}
