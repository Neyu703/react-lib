import { jsx as _jsx } from "react/jsx-runtime";
import { Text } from "react-native";
const GLYPHS = {
    clear: "×",
    close: "×",
    search: "⌕",
    expand: "⌄",
    open: "›",
    check: "✓",
    info: "i",
    ok: "✓",
    warning: "!",
    error: "!",
};
/** Plain characters for the lib's own icons, until the app sets its icon set with `configureNativeUi`. */
export function FallbackIcon({ name, size, color }) {
    return (_jsx(Text, { "aria-hidden": true, importantForAccessibility: "no", style: { color, fontSize: size, lineHeight: size }, children: GLYPHS[name] ?? "•" }));
}
