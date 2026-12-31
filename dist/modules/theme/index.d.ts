import { PaletteSelect } from "./PaletteSelect.js";
import { ThemeToggle } from "./ThemeToggle.js";
/** Module form: no state of its own (the app keeps palette and mode), only components. */
export declare const themeModule: {
    readonly components: {
        readonly ThemeToggle: typeof ThemeToggle;
        readonly PaletteSelect: typeof PaletteSelect;
    };
};
export { PaletteSelect, ThemeToggle };
export type { PaletteSelectProps } from "./PaletteSelect.js";
export type { ThemeToggleProps } from "./ThemeToggle.js";
export { effectiveMode, findPalette, nextMode, paintPalette, paletteColors } from "./paint.js";
export { PALETTES, PALETTE_TOKENS } from "../../shared/palettes.js";
export type { Palette, PaletteColors, ResolvedMode, ThemeChoice, ThemeMode, } from "../../shared/palettes.js";
export { subscribeToSystemTheme, useSystemDark } from "./useSystemDark.js";
export { useThemePaint } from "./useThemePaint.js";
