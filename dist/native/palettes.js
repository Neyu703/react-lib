export { PALETTES } from "../shared/palettes.js";
/** The native colours of a palette from `PALETTES`; `more` replaces single ones. */
export function nativeColors(palette, mode, more = {}) {
    const colors = palette[mode] ?? palette.dark ?? palette.light ?? [];
    const at = (index) => colors[index];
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
