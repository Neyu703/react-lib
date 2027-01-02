import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef, useState } from "react";
import { Animated, Modal, PixelRatio, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions } from "react-native";
import { NO_SELECT, RADIUS_PANEL, withFeedback, withTint } from "./feedback.js";
import { usePresence } from "./motion.js";
import { nativeStyles, useNativeUi } from "./ui.js";
const BUTTON = 44;
const ROW = 48;
const MENU_WIDTH = 224;
const PADDING = 6;
const MAX_ROWS = 7;
const useStyles = nativeStyles((colors) => StyleSheet.create({
    button: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        gap: 8,
        minHeight: BUTTON,
        paddingLeft: 14,
        paddingRight: 18,
        borderRadius: BUTTON / 2,
        backgroundColor: colors.tint,
    },
    locked: { opacity: 0.45 },
    hidden: { opacity: 0 },
    text: { color: colors.onTint, fontSize: 16, fontWeight: "600", ...NO_SELECT },
    openText: { color: colors.label },
    backdrop: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 },
    surface: { position: "absolute", overflow: "hidden", borderWidth: 1, borderColor: colors.separatorStrong, boxShadow: "0px 10px 30px rgba(0,0,0,0.35)" },
    header: { flexDirection: "row", alignItems: "center", gap: 8, paddingLeft: 13, paddingRight: 17 },
    list: { padding: PADDING },
    row: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 10, borderRadius: 8 },
    rowPressed: { backgroundColor: colors.tintSoft },
    rowText: { flexShrink: 1, color: colors.label, fontSize: 16, ...NO_SELECT },
    danger: { color: colors.red },
}));
/** A button that stretches into its menu and shrinks back. A press outside or the back button closes it. */
export function MorphMenu({ label, items, onSelect, icon, disabled = false, id }) {
    const styles = useStyles();
    const { colors } = useNativeUi();
    const window = useWindowDimensions();
    const button = useRef(null);
    const [anchor, setAnchor] = useState({ x: 0, y: 0, width: 0, height: 0 });
    const [open, setOpen] = useState(false);
    const { isMounted, progress } = usePresence(open && !disabled, { useNativeDriver: false });
    const show = () => {
        button.current.measureInWindow((x, y, width, height) => {
            setAnchor({ x, y, width, height });
            setOpen(true);
        });
    };
    const close = () => setOpen(false);
    // Fixed row heights (grown with the system's text size), so that the size is known before the first frame
    const row = Math.round(ROW * Math.max(1, PixelRatio.getFontScale()));
    const listHeight = Math.min(items.length, MAX_ROWS) * row + 2 * PADDING;
    const width = Math.max(MENU_WIDTH, anchor.width);
    const up = anchor.y + anchor.height + listHeight > window.height && anchor.y > listHeight;
    const end = anchor.x + width > window.width;
    const grow = (from, to) => progress.interpolate({ inputRange: [0, 1], outputRange: [from, to] });
    const mark = (color) => icon ?? _jsx(Text, { style: [styles.text, color], children: "+" });
    return (_jsxs(_Fragment, { children: [_jsxs(Pressable, { ref: button, id: id, role: "button", "aria-label": label, "aria-expanded": open, "aria-disabled": disabled, disabled: disabled, style: withFeedback([styles.button, disabled && styles.locked, isMounted && styles.hidden]), onPress: show, children: [mark({}), _jsx(Text, { style: styles.text, children: label })] }), isMounted ? (_jsxs(Modal, { testID: "morph-menu", visible: true, transparent: true, statusBarTranslucent: true, animationType: "none", onRequestClose: close, children: [_jsx(Pressable, { testID: "morph-menu-backdrop", style: styles.backdrop, onPress: close, role: "none" }), _jsxs(Animated.View, { style: [
                            styles.surface,
                            {
                                flexDirection: up ? "column-reverse" : "column",
                                ...(up ? { bottom: window.height - anchor.y - anchor.height } : { top: anchor.y }),
                                ...(end ? { right: window.width - anchor.x - anchor.width } : { left: anchor.x }),
                                width: grow(anchor.width, width),
                                height: grow(anchor.height, anchor.height + listHeight),
                                borderRadius: grow(BUTTON / 2, RADIUS_PANEL),
                                backgroundColor: progress.interpolate({ inputRange: [0, 1], outputRange: [colors.tint, colors.bgCard] }),
                            },
                        ], children: [_jsxs(Pressable, { role: "button", "aria-label": label, "aria-expanded": true, style: [styles.header, { height: anchor.height - 2 }], onPress: close, children: [_jsx(Animated.View, { style: { transform: [{ rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ["0deg", icon === undefined ? "45deg" : "0deg"] }) }] }, children: mark(styles.openText) }), _jsx(Text, { style: [styles.text, styles.openText], numberOfLines: 1, children: label })] }), _jsx(Animated.View, { style: { opacity: progress, width }, role: "menu", children: _jsx(ScrollView, { style: { height: listHeight }, contentContainerStyle: styles.list, keyboardShouldPersistTaps: "handled", children: items.map((item) => (_jsxs(Pressable, { role: "menuitem", "aria-disabled": item.disabled, disabled: item.disabled, style: withTint([styles.row, { height: row }, item.disabled && styles.locked], styles.rowPressed), onPress: () => {
                                            close();
                                            onSelect(item.id);
                                        }, children: [item.icon, _jsx(Text, { style: [styles.rowText, item.danger && styles.danger], numberOfLines: 1, children: item.label })] }, item.id))) }) })] })] })) : null] }));
}
