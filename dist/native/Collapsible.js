import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { NO_SELECT, RADIUS_CONTROL, RADIUS_PANEL, withFeedback } from "./feedback.js";
import { Glyph } from "./Glyph.js";
import { EASE_IN_OUT, NATIVE_DRIVER, OPEN_MS, useReducedMotion } from "./motion.js";
import { Fold } from "./Fold.js";
import { nativeStyles, useNativeUi } from "./ui.js";
const useStyles = nativeStyles((colors) => StyleSheet.create({
    card: { borderRadius: RADIUS_PANEL, backgroundColor: colors.bgCard, paddingHorizontal: 16 },
    head: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 48, borderRadius: RADIUS_CONTROL },
    title: { flex: 1, color: colors.label, fontSize: 16, fontWeight: "600", ...NO_SELECT },
    body: { paddingBottom: 16 },
}));
/** A card that folds shut to its title; the whole title row is the target. The owner keeps the collapsed state. */
export function Collapsible({ collapsed, onToggle, title, id, toggleLabel, children }) {
    const styles = useStyles();
    const { colors, texts } = useNativeUi();
    const reduced = useReducedMotion();
    const turn = useRef(new Animated.Value(collapsed ? 0 : 1)).current;
    useEffect(() => {
        Animated.timing(turn, {
            toValue: collapsed ? 0 : 1,
            duration: reduced ? 0 : OPEN_MS,
            easing: EASE_IN_OUT,
            useNativeDriver: NATIVE_DRIVER,
        }).start();
    }, [collapsed, reduced, turn]);
    const rotate = turn.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "180deg"] });
    return (_jsxs(View, { id: id, style: styles.card, children: [_jsxs(Pressable, { style: withFeedback(styles.head), onPress: () => onToggle(), role: "button", "aria-expanded": !collapsed, "aria-label": toggleLabel ?? (typeof title === "string" ? title : texts.fold), children: [typeof title === "string" ? _jsx(Text, { style: styles.title, children: title }) : _jsx(View, { style: styles.title, children: title }), _jsx(Animated.View, { style: { transform: [{ rotate }] }, children: _jsx(Glyph, { icon: "expand", size: 20, color: colors.labelTertiary }) })] }), _jsx(Fold, { isOpen: !collapsed, startsOpen: true, children: _jsx(View, { style: styles.body, children: children }) })] }));
}
