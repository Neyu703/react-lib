import { jsx as _jsx } from "react/jsx-runtime";
import { Pressable, StyleSheet } from "react-native";
import { withFeedback } from "./feedback.js";
import { Glyph } from "./Glyph.js";
import { nativeStyles, useNativeUi } from "./ui.js";
const useStyles = nativeStyles((colors) => StyleSheet.create({
    button: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
    tinted: { backgroundColor: colors.tintSoft },
    locked: { opacity: 0.5 },
}));
/** A round 44 px target with only an icon. */
export function IconButton({ icon, label, onClick, disabled = false, "aria-pressed": isPressed, tinted = isPressed, color, style }) {
    const styles = useStyles();
    const { colors } = useNativeUi();
    return (_jsx(Pressable, { style: withFeedback([styles.button, tinted && styles.tinted, disabled && styles.locked, style]), onPress: () => onClick?.(), disabled: disabled, role: "button", "aria-label": label, "aria-selected": isPressed, children: _jsx(Glyph, { icon: icon, size: 22, color: color ?? (tinted ? colors.tintLabel : colors.labelSecondary) }) }));
}
