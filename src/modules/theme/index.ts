import { PaletteSelect } from "./PaletteSelect.js";
import { ThemeToggle } from "./ThemeToggle.js";

/** Module form: no state of its own (the app keeps palette and mode), only components. */
export const themeModule = {
  components: { ThemeToggle, PaletteSelect },
} as const;

export { PaletteSelect, ThemeToggle };
export type { PaletteSelectProps } from "./PaletteSelect.js";
export type { ThemeToggleProps } from "./ThemeToggle.js";
export { effectiveMode, findPalette, nextMode, paintPalette, paletteColors } from "./paint.js";
export { PALETTES, PALETTE_TOKENS } from "../../shared/palettes.js";
export type {
  Palette,
  PaletteColors,
  ResolvedMode,
  ThemeChoice,
  ThemeMode,
} from "../../shared/palettes.js";
export { subscribeToSystemTheme, useSystemDark } from "./useSystemDark.js";
export { useThemePaint } from "./useThemePaint.js";
