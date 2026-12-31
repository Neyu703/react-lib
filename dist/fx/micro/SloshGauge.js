import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { classes } from "../motion.js";
/** Two periods of a wave, so sliding by one period loops seamlessly. */
const WAVE = "M0 10 Q25 0 50 10 T100 10 T150 10 T200 10 V140 H0 Z";
/** A round tank filled with liquid that sloshes when the level changes. */
export function SloshGauge({ label, value, format = (share) => `${Math.round(share * 100)} %`, tone = "tint", className }) {
    const share = Math.min(1, Math.max(0, value));
    /** Counts the changes, so each one restarts the slosh. */
    const [slosh, setSlosh] = useState({ share, count: 0 });
    useEffect(() => {
        setSlosh((last) => (last.share === share ? last : { share, count: last.count + 1 }));
    }, [share]);
    return (_jsxs("span", { className: classes("fx-tank", className), "data-tone": tone, role: "meter", "aria-label": label, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": Math.round(share * 100), "aria-valuetext": format(share), style: { "--fx-share": share }, children: [_jsx("span", { className: "fx-tank-liquid", "aria-hidden": "true", children: _jsx("span", { "data-slosh": slosh.count > 0 || undefined, children: ["back", "front"].map((layer) => (_jsx("svg", { "data-layer": layer, viewBox: "0 0 200 140", preserveAspectRatio: "none", children: _jsx("path", { d: WAVE }) }, layer))) }, slosh.count) }), _jsx("span", { className: "fx-tank-text", children: format(share) })] }));
}
