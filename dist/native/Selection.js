import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { countPicked } from "../shared/defaults.js";
import { Button } from "./Button.js";
import { withFeedback } from "./feedback.js";
import { Glyph } from "./Glyph.js";
import { nativeStyles, useNativeUi } from "./ui.js";
const useStyles = nativeStyles((colors) => StyleSheet.create({
    target: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
    locked: { opacity: 0.5 },
    box: { width: 22, height: 22, borderWidth: 2, borderColor: colors.labelSecondary, borderRadius: 6, alignItems: "center", justifyContent: "center" },
    boxOn: { borderColor: colors.tint, backgroundColor: colors.tint },
    dash: { width: 10, height: 2, borderRadius: 1, backgroundColor: colors.onTint },
    bar: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 },
    count: { flexGrow: 1, color: colors.label, fontSize: 15, fontWeight: "600" },
}));
/** A checkbox for a row or for the whole list, with a target larger than its box. */
export function SelectionCheckbox({ label, checked, indeterminate = false, onChange, disabled = false }) {
    const styles = useStyles();
    const { colors } = useNativeUi();
    return (_jsx(Pressable, { style: withFeedback([styles.target, disabled && styles.locked]), onPress: () => onChange(!checked), disabled: disabled, role: "checkbox", "aria-label": label, "aria-checked": indeterminate ? "mixed" : checked, children: _jsx(View, { style: [styles.box, (checked || indeterminate) && styles.boxOn], children: indeterminate ? _jsx(View, { style: styles.dash }) : checked ? _jsx(Glyph, { icon: "check", size: 16, color: colors.onTint }) : null }) }));
}
/** The actions for several rows. They appear once something is picked, and the count is announced. */
export function BulkBar({ count, onClear, children, countText = countPicked, clearLabel }) {
    const styles = useStyles();
    const { texts } = useNativeUi();
    return (_jsxs(View, { style: styles.bar, children: [_jsx(Text, { style: styles.count, role: "status", "aria-live": "polite", children: count > 0 ? countText(count) : "" }), count > 0 ? (_jsxs(_Fragment, { children: [children, _jsx(Button, { variant: "plain", onClick: onClear, children: clearLabel ?? texts.clearSelection })] })) : null] }));
}
