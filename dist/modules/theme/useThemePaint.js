import { useEffect } from "react";
import { paintPalette } from "./paint.js";
import { subscribeToSystemTheme } from "./useSystemDark.js";
/** Paints the chosen palette and mode, again whenever they or the system theme change. */
export function useThemePaint(palette, mode, palettes) {
    useEffect(() => {
        paintPalette(palette, mode, palettes);
        return subscribeToSystemTheme(() => paintPalette(palette, mode, palettes));
    }, [palette, mode, palettes]);
}
