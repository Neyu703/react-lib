import type { Palette, ResolvedMode } from "../shared/palettes.js";
import type { NativeColors } from "./ui.js";
export { PALETTES } from "../shared/palettes.js";
export type { Palette, PaletteColors, ResolvedMode } from "../shared/palettes.js";
/** The native colours of a palette from `PALETTES`; `more` replaces single ones. */
export declare function nativeColors(palette: Palette, mode: ResolvedMode, more?: Partial<NativeColors>): NativeColors;
