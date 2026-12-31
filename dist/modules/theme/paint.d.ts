import { type Palette, type PaletteColors, type ResolvedMode, type ThemeMode } from "../../shared/palettes.js";
export declare const MODE_ORDER: readonly ThemeMode[];
export declare const DARK_QUERY = "(prefers-color-scheme: dark)";
/** The palette with this id; an unknown id gives the first palette. */
export declare const findPalette: (id: string, palettes?: readonly Palette[]) => Palette;
/** "auto" follows the operating system, otherwise "light" or "dark". */
export declare const effectiveMode: (mode: ThemeMode) => ResolvedMode;
/** The colours a palette has in a mode; a palette without that mode falls back to the first palette. */
export declare const paletteColors: (palette: Palette, resolved: ResolvedMode, palettes?: readonly Palette[]) => PaletteColors;
/** The mode a click on the mode button switches to: auto, light, dark, auto. */
export declare const nextMode: (mode: ThemeMode) => ThemeMode;
/**
 * Paints palette and mode onto the page (the lib tokens on `<html>` and `color-scheme`) without saving anything, also used for the preview.
 * Call it before the first render so nothing flashes in the wrong colours.
 */
export declare function paintPalette(id: string, mode: ThemeMode, palettes?: readonly Palette[]): void;
