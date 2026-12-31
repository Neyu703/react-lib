import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Pressable, StyleSheet, Text } from "react-native";
import { NO_SELECT, withFeedback } from "./feedback.js";
import { Glyph } from "./Glyph.js";
import { nativeStyles, useNativeUi } from "./ui.js";
const useStyles = nativeStyles((colors) => StyleSheet.create({
    chip: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        minHeight: 36,
        maxWidth: "100%",
        paddingLeft: 14,
        paddingRight: 10,
        borderRadius: 18,
        backgroundColor: colors.tintSoft,
    },
    text: { flexShrink: 1, color: colors.tintLabel, fontSize: 14, fontWeight: "600", ...NO_SELECT },
}));
/** Something picked, such as an active filter; pressing it takes it away. */
export function Chip({ children, removeLabel, onRemove }) {
    const styles = useStyles();
    const { colors } = useNativeUi();
    return (_jsxs(Pressable, { style: withFeedback(styles.chip), onPress: () => onRemove(), hitSlop: 6, role: "button", "aria-label": removeLabel, children: [_jsx(Text, { style: styles.text, numberOfLines: 1, children: children }), _jsx(Glyph, { icon: "close", size: 16, color: colors.tintLabel })] }));
}
