import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Children, isValidElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { NO_SELECT, RADIUS_PANEL, withTint } from "./feedback.js";
import { Glyph } from "./Glyph.js";
import { useIsLargeText, useLineLimit } from "./largeText.js";
import { SwitchTrack } from "./Switch.js";
import { nativeStyles, useNativeUi } from "./ui.js";
const ROW_PADDING = 16;
const useStyles = nativeStyles((colors) => StyleSheet.create({
    group: { gap: 8 },
    title: { color: colors.labelSecondary, fontSize: 13, fontWeight: "600", paddingHorizontal: ROW_PADDING },
    footer: { color: colors.labelTertiary, fontSize: 13, lineHeight: 18, paddingHorizontal: ROW_PADDING },
    body: { backgroundColor: colors.bgCard, borderRadius: RADIUS_PANEL, overflow: "hidden" },
    line: { height: StyleSheet.hairlineWidth, marginLeft: ROW_PADDING, backgroundColor: colors.separatorStrong },
    row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 48, paddingHorizontal: ROW_PADDING, paddingVertical: 8 },
    active: { backgroundColor: colors.tintSoft },
    locked: { opacity: 0.5 },
    tile: { width: 30, height: 30, borderRadius: 8, alignItems: "center", justifyContent: "center" },
    label: { flexGrow: 1, flexShrink: 1, color: colors.label, fontSize: 16, ...NO_SELECT },
    texts: { flexGrow: 1, flexShrink: 1, flexDirection: "row", alignItems: "center", gap: 12 },
    // Side by side, large texts would leave each other a word's width at most.
    textsLarge: { flexDirection: "column", alignItems: "stretch", gap: 2 },
    labelLarge: { flexGrow: 0 },
    valueLarge: { maxWidth: "100%" },
    action: { color: colors.tintLabel },
    // Keeps its width: the label can wrap, a short value would end up as "O…".
    value: { flexShrink: 0, maxWidth: "55%", color: colors.labelSecondary, fontSize: 15, ...NO_SELECT },
}));
/** A titled block of rows on one shared surface, separated by hairlines. */
export function ListGroup({ title, footer, children }) {
    const styles = useStyles();
    const rows = Children.toArray(children).filter(isValidElement);
    return (_jsxs(View, { style: styles.group, children: [title && (_jsx(Text, { style: styles.title, role: "heading", children: title })), _jsx(View, { style: styles.body, children: rows.map((row, index) => (_jsxs(View, { children: [index > 0 && _jsx(View, { style: styles.line }), row] }, row.key))) }), footer && _jsx(Text, { style: styles.footer, children: footer })] }));
}
function IconTile({ icon, color }) {
    const styles = useStyles();
    return (_jsx(View, { style: [styles.tile, { backgroundColor: color }], children: _jsx(Glyph, { icon: icon, size: 18, color: "#ffffff" }) }));
}
/** A row that opens a page, picks a value, does something or only shows a value. */
export function ListRow({ label, value, icon, iconColor, onClick, disabled = false, current = false, trailing, }) {
    const styles = useStyles();
    const isLarge = useIsLargeText();
    const lineLimit = useLineLimit();
    const { colors } = useNativeUi();
    const isChoice = trailing === "chosen" || trailing === "unchosen";
    const content = (_jsxs(_Fragment, { children: [icon ? _jsx(IconTile, { icon: icon, color: iconColor }) : null, _jsxs(View, { style: [styles.texts, isLarge && styles.textsLarge], children: [_jsx(Text, { style: [styles.label, isLarge && styles.labelLarge, onClick && !trailing && styles.action], children: label }), value !== undefined && (_jsx(Text, { style: [styles.value, isLarge && styles.valueLarge], numberOfLines: lineLimit, children: value }))] }), trailing === "page" && _jsx(Glyph, { icon: "open", size: 18, color: colors.labelTertiary }), trailing === "chosen" && _jsx(Glyph, { icon: "check", size: 20, color: colors.tintLabel })] }));
    if (!onClick)
        return _jsx(View, { style: styles.row, children: content });
    return (_jsx(Pressable, { style: withTint([styles.row, current && styles.active, disabled && styles.locked], styles.active), onPress: () => onClick(), disabled: disabled, role: isChoice ? "radio" : "button", "aria-label": value ? `${label}, ${value}` : label, "aria-checked": isChoice ? trailing === "chosen" : undefined, ...(current ? { "aria-current": "page" } : {}), children: content }));
}
/** A row that switches something on or off; the whole row is the target. */
export function SwitchRow({ label, checked, onChange, icon, iconColor, disabled = false }) {
    const styles = useStyles();
    return (_jsxs(Pressable, { style: withTint([styles.row, disabled && styles.locked], styles.active), onPress: () => onChange(!checked), disabled: disabled, role: "switch", "aria-checked": checked, "aria-label": label, children: [icon ? _jsx(IconTile, { icon: icon, color: iconColor }) : null, _jsx(Text, { style: styles.label, children: label }), _jsx(SwitchTrack, { checked: checked })] }));
}
