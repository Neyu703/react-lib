import { PALETTES, PALETTE_TOKENS, } from "../../shared/palettes.js";
export const MODE_ORDER = ["auto", "light", "dark"];
export const DARK_QUERY = "(prefers-color-scheme: dark)";
/** The palette with this id; an unknown id gives the first palette. */
export const findPalette = (id, palettes = PALETTES) => palettes.find((palette) => palette.id === id) ?? palettes[0];
/** "auto" follows the operating system, otherwise "light" or "dark". */
export const effectiveMode = (mode) => mode === "auto" ? (window.matchMedia(DARK_QUERY).matches ? "dark" : "light") : mode;
/** The colours a palette has in a mode; a palette without that mode falls back to the first palette. */
export const paletteColors = (palette, resolved, palettes = PALETTES) => palette[resolved] ?? palettes[0][resolved];
/** The mode a click on the mode button switches to: auto, light, dark, auto. */
export const nextMode = (mode) => MODE_ORDER[(MODE_ORDER.indexOf(mode) + 1) % MODE_ORDER.length];
/**
 * Paints palette and mode onto the page (the lib tokens on `<html>` and `color-scheme`) without saving anything, also used for the preview.
 * Call it before the first render so nothing flashes in the wrong colours.
 */
export function paintPalette(id, mode, palettes = PALETTES) {
    const resolved = effectiveMode(mode);
    const colors = paletteColors(findPalette(id, palettes), resolved, palettes);
    const style = document.documentElement.style;
    PALETTE_TOKENS.forEach((token, index) => style.setProperty(`--${token}`, colors[index]));
    style.colorScheme = resolved;
}
