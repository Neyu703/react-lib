import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { classes } from "../motion.js";
import { Check, Cross, Mic } from "./icons.js";
const BARS = 24;
const SAMPLE_MS = 90;
/** A microphone button that opens into a pill with a running waveform and the time. */
export function VoicePill({ recording, onStart, onStop, onCancel, level = 0, disabled, className }) {
    const latest = useRef(level);
    latest.current = level;
    const [wave, setWave] = useState([]);
    const [samples, setSamples] = useState(0);
    useEffect(() => {
        if (!recording)
            return undefined;
        setWave([]);
        setSamples(0);
        const timer = setInterval(() => {
            setWave((bars) => [...bars.slice(1 - BARS), Math.min(1, Math.max(0, latest.current))]);
            setSamples((count) => count + 1);
        }, SAMPLE_MS);
        return () => clearInterval(timer);
    }, [recording]);
    const seconds = Math.floor((samples * SAMPLE_MS) / 1000);
    return (_jsxs("div", { className: classes("fx-voice", className), "data-recording": recording || undefined, children: [recording ? (_jsxs(_Fragment, { children: [_jsx("button", { type: "button", className: "fx-voice-cancel fx-plain", "aria-label": "Aufnahme verwerfen", title: "Aufnahme verwerfen", onClick: onCancel, children: _jsx(Cross, {}) }), _jsx("span", { className: "fx-voice-wave", "aria-hidden": "true", children: Array.from({ length: BARS }, (_, at) => (_jsx("i", { style: { "--fx-level": wave[wave.length - BARS + at] ?? 0 } }, at))) }), _jsxs("span", { className: "fx-voice-time", role: "timer", children: [Math.floor(seconds / 60), ":", String(seconds % 60).padStart(2, "0")] })] })) : null, _jsx("button", { type: "button", className: "fx-voice-main fx-plain", "aria-label": recording ? "Aufnahme beenden" : "Sprechen", title: recording ? "Aufnahme beenden" : "Sprechen", disabled: disabled, onClick: recording ? onStop : onStart, children: recording ? _jsx(Check, {}) : _jsx(Mic, {}) })] }));
}
