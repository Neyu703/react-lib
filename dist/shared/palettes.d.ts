/** The palette slots in the order of `Palette.light` / `Palette.dark`, with the lib token each one paints. */
export declare const PALETTE_TOKENS: readonly ["bg-grouped", "bg-card", "label", "label-secondary", "separator", "tint", "on-tint", "tint-soft", "green", "green-soft", "orange", "orange-soft", "red", "red-soft"];
/** One colour per entry of `PALETTE_TOKENS`. */
export type PaletteColors = readonly string[];
/** A colour palette; `null` means the palette only exists in the other mode (the first palette fills in). */
export interface Palette {
    id: string;
    name: string;
    light: PaletteColors | null;
    dark: PaletteColors | null;
}
export type ThemeMode = "auto" | "light" | "dark";
export type ResolvedMode = "light" | "dark";
/** What `saveTheme` receives: the stored choice of an app. */
export interface ThemeChoice {
    mode: ThemeMode;
    palette: string;
}
export declare const PALETTES: readonly Palette[];
