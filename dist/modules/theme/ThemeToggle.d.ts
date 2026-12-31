import type { ThemeMode } from "../../shared/palettes.js";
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
/** Sun or moon for the effective mode, with an "A" next to it in auto mode; a click cycles auto, light, dark and calls `saveTheme`. */
export declare function ThemeToggle({ mode, palette, onChange, titles, switchHint, className, }: ThemeToggleProps): import("react").JSX.Element;
