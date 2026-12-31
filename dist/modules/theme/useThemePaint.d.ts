import type { Palette, ThemeMode } from "../../shared/palettes.js";
/** Paints the chosen palette and mode, again whenever they or the system theme change. */
export declare function useThemePaint(palette: string, mode: ThemeMode, palettes?: readonly Palette[]): void;
