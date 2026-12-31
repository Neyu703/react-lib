import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { reactLibHandlers } from "../../core/host.js";
import { effectiveMode, nextMode } from "./paint.js";
import { revealTheme } from "./revealTheme.js";
import { useSystemDark } from "./useSystemDark.js";
const DEFAULT_TITLES = {
    auto: "Auto (follows the operating system)",
    light: "Light",
    dark: "Dark",
};
function SunIcon() {
    return (_jsxs("svg", { viewBox: "0 0 24 24", "aria-hidden": "true", children: [_jsx("circle", { cx: "12", cy: "12", r: "4.5" }), _jsx("path", { d: "M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })] }));
}
function MoonIcon() {
    return (_jsx("svg", { viewBox: "0 0 24 24", "aria-hidden": "true", children: _jsx("path", { d: "M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a9 9 0 1 0 11 11z" }) }));
}
/** Sun or moon for the effective mode, with an "A" next to it in auto mode; a click cycles auto, light, dark and calls `saveTheme`. */
export function ThemeToggle({ mode, palette, onChange, titles = DEFAULT_TITLES, switchHint = " – click to switch to ", className = "", }) {
    useSystemDark(); // "auto" shows the system's mode, so a change of the system theme must re-render
    const next = nextMode(mode);
    return (_jsxs("button", { className: `theme-toggle ${className}`.trim(), type: "button", title: titles[mode] + switchHint + titles[next], onClick: (event) => {
            // nothing to reveal when the visible mode stays the same (auto to the mode of the system)
            if (effectiveMode(next) === effectiveMode(mode))
                onChange(next);
            else
                revealTheme(event.currentTarget, () => onChange(next));
            reactLibHandlers().saveTheme({ mode: next, palette });
        }, children: [effectiveMode(mode) === "dark" ? _jsx(MoonIcon, {}) : _jsx(SunIcon, {}), mode === "auto" ? _jsx("span", { className: "theme-auto-badge", children: "A" }) : null] }));
}
