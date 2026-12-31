// Own entry point (`@neyu703/react-lib/native/palettes`): Metro bundles whatever an index reaches, used or not.
import type { Palette, ResolvedMode } from "../shared/palettes.js";
import type { NativeColors } from "./ui.js";

export { PALETTES } from "../shared/palettes.js";
export type { Palette, PaletteColors, ResolvedMode } from "../shared/palettes.js";

/** The native colours of a palette from `PALETTES`; `more` replaces single ones. */
export function nativeColors(palette: Palette, mode: ResolvedMode, more: Partial<NativeColors> = {}): NativeColors {
  const colors = palette[mode] ?? palette.dark ?? palette.light ?? [];
  const at = (index: number): string => colors[index] as string;
  return {
    bgGrouped: at(0),
    bgCard: at(1),
    bgRaised: at(0),
    bgField: at(1),
    label: at(2),
    labelSecondary: at(3),
    labelTertiary: at(3),
    placeholder: at(3),
    separator: at(4),
    separatorStrong: at(4),
    tint: at(5),
    onTint: at(6),
    tintLabel: at(5),
    tintSoft: at(7),
    green: at(8),
    orange: at(10),
    red: at(12),
    overlay: "rgba(0,0,0,0.5)",
    ...more,
  };
}
