import { reactLibHandlers } from "../../core/host.js";
import { effectiveMode, nextMode } from "./paint.js";
import type { ThemeMode } from "../../shared/palettes.js";
import { revealTheme } from "./revealTheme.js";
import { useSystemDark } from "./useSystemDark.js";

const DEFAULT_TITLES: Record<ThemeMode, string> = {
  auto: "Auto (follows the operating system)",
  light: "Light",
  dark: "Dark",
};

export interface ThemeToggleProps {
  mode: ThemeMode;
  /** The stored palette; goes to `saveTheme` together with the new mode. */
  palette: string;
  onChange: (mode: ThemeMode) => void;
  /** Texts of the three modes for the tooltip. */
  titles?: Record<ThemeMode, string>;
  /** Joins the current and the next title, e.g. " – click to switch to ". */
  switchHint?: string;
  className?: string;
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4.5" />
      <path
        d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a9 9 0 1 0 11 11z" />
    </svg>
  );
}

/** Sun or moon for the effective mode, with an "A" next to it in auto mode; a click cycles auto, light, dark and calls `saveTheme`. */
export function ThemeToggle({
  mode,
  palette,
  onChange,
  titles = DEFAULT_TITLES,
  switchHint = " – click to switch to ",
  className = "",
}: ThemeToggleProps) {
  useSystemDark(); // "auto" shows the system's mode, so a change of the system theme must re-render
  const next = nextMode(mode);
  return (
    <button
      className={`theme-toggle ${className}`.trim()}
      type="button"
      title={titles[mode] + switchHint + titles[next]}
      onClick={(event) => {
        // nothing to reveal when the visible mode stays the same (auto to the mode of the system)
        if (effectiveMode(next) === effectiveMode(mode)) onChange(next);
        else revealTheme(event.currentTarget, () => onChange(next));
        reactLibHandlers().saveTheme({ mode: next, palette });
      }}
    >
      {effectiveMode(mode) === "dark" ? <MoonIcon /> : <SunIcon />}
      {mode === "auto" ? <span className="theme-auto-badge">A</span> : null}
    </button>
  );
}
