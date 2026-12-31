import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { NO_SELECT, RADIUS_PANEL, withFeedback } from "./feedback.js";
import { Glyph } from "./Glyph.js";
import { nativeStyles, useNativeUi } from "./ui.js";
const useStyles = nativeStyles((colors) => StyleSheet.create({
    bar: {
        flexDirection: "row",
        padding: 4,
        backgroundColor: colors.bgRaised,
        borderWidth: 1,
        borderColor: colors.separatorStrong,
        borderRadius: RADIUS_PANEL,
    },
    action: { flex: 1, alignItems: "center", justifyContent: "center", gap: 2, minHeight: 56, paddingHorizontal: 4 },
    locked: { opacity: 0.5 },
    text: { color: colors.tintLabel, fontSize: 12, fontWeight: "600", ...NO_SELECT },
}));
/** Equal-width actions, icon above text, within reach of the thumb. */
export function ActionBar({ label, actions, disabled = false }) {
    const styles = useStyles();
    const { colors } = useNativeUi();
    return (_jsx(View, { style: styles.bar, role: "toolbar", "aria-label": label, children: actions.map((action) => {
            const isLocked = disabled || action.disabled === true;
            return (_jsxs(Pressable, { style: withFeedback([styles.action, isLocked && styles.locked]), onPress: () => action.onClick(), disabled: isLocked, role: "button", "aria-label": action.label, children: [_jsx(Glyph, { icon: action.icon, size: 22, color: colors.tintLabel }), _jsx(Text, { style: styles.text, numberOfLines: 1, children: action.label })] }, action.id));
        }) }));
}
