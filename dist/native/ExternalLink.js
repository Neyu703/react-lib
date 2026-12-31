import { jsx as _jsx } from "react/jsx-runtime";
import { Linking, Pressable, StyleSheet, Text } from "react-native";
import { NO_SELECT, RADIUS_CONTROL, withFeedback } from "./feedback.js";
import { nativeStyles } from "./ui.js";
const useStyles = nativeStyles((colors) => StyleSheet.create({
    target: { flexDirection: "row", alignItems: "center", justifyContent: "center", minHeight: 44, paddingHorizontal: 8, borderRadius: RADIUS_CONTROL },
    text: { flexShrink: 1, color: colors.tintLabel, fontSize: 15, textDecorationLine: "underline", ...NO_SELECT },
}));
/** Underlined text that opens a page outside the app. */
export function ExternalLink({ href, children }) {
    const styles = useStyles();
    return (_jsx(Pressable, { style: withFeedback(styles.target), onPress: () => void Linking.openURL(href), role: "link", children: _jsx(Text, { style: styles.text, children: children }) }));
}
