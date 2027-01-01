import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { NO_SELECT, RADIUS_CONTROL, withFeedback, withTint } from "./feedback.js";
import { Glyph } from "./Glyph.js";
import { useIsLargeText, useLineLimit } from "./largeText.js";
import { Sheet } from "./Sheet.js";
import { nativeStyles, useNativeUi } from "./ui.js";
const useStyles = nativeStyles((colors) => StyleSheet.create({
    field: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingVertical: 4,
        borderWidth: 1,
        borderColor: colors.separatorStrong,
        borderRadius: RADIUS_CONTROL,
        backgroundColor: colors.bgField,
    },
    locked: { opacity: 0.5 },
    label: { color: colors.labelSecondary, ...NO_SELECT },
    value: { flex: 1, color: colors.label, textAlign: "right", ...NO_SELECT },
    texts: { flexGrow: 1, flexShrink: 1, flexDirection: "row", alignItems: "center", gap: 8 },
    textsLarge: { flexDirection: "column", alignItems: "stretch", gap: 2 },
    valueLarge: { flexGrow: 0, flexShrink: 1, flexBasis: "auto", textAlign: "left" },
    option: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        minHeight: 48,
        paddingHorizontal: 12,
        // Lets the tint reach beyond the text, which stays in line with the title.
        marginHorizontal: -12,
        borderRadius: RADIUS_CONTROL,
    },
    optionActive: { backgroundColor: colors.tintSoft },
    optionText: { flex: 1, color: colors.label, fontSize: 16, ...NO_SELECT },
    optionChosen: { color: colors.tintLabel, fontWeight: "600" },
}));
/** A field that names what is chosen and opens the list of options in a `Sheet`. */
export function Select({ id, label, value, onChange, options, disabled = false, scale = 1, closeLabel, }) {
    const styles = useStyles();
    const isLarge = useIsLargeText();
    const lineLimit = useLineLimit();
    const { colors } = useNativeUi();
    const [isOpen, setIsOpen] = useState(false);
    const chosen = options.find(([key]) => key === value)?.[1] ?? "";
    const fontSize = 15 * scale;
    return (_jsxs(_Fragment, { children: [_jsxs(Pressable, { id: id, style: withFeedback([styles.field, { minHeight: 48 * scale, paddingHorizontal: 14 * scale }, disabled && styles.locked]), onPress: () => setIsOpen(true), disabled: disabled, role: "button", "aria-label": `${label}: ${chosen}`, "aria-expanded": isOpen, children: [_jsxs(View, { style: [styles.texts, isLarge && styles.textsLarge], children: [_jsx(Text, { style: [styles.label, { fontSize }], children: label }), _jsx(Text, { style: [styles.value, isLarge && styles.valueLarge, { fontSize }], numberOfLines: lineLimit, children: chosen })] }), _jsx(Glyph, { icon: "expand", size: 16 * scale, color: colors.labelTertiary })] }), _jsx(Sheet, { open: isOpen, onClose: () => setIsOpen(false), title: label, closeLabel: closeLabel, children: _jsx(View, { role: "menu", children: options.map(([key, text, isLocked = false]) => (_jsxs(Pressable, { style: withTint([styles.option, isLocked && styles.locked], styles.optionActive), onPress: () => {
                            onChange(key);
                            setIsOpen(false);
                        }, disabled: isLocked, role: "menuitem", "aria-label": text, "aria-selected": key === value, children: [_jsx(Text, { style: [styles.optionText, key === value && styles.optionChosen], children: text }), key === value && _jsx(Glyph, { icon: "check", size: 20, color: colors.tintLabel })] }, key))) }) })] }));
}
