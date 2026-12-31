import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId } from "react";
import { Platform, StyleSheet, Text, TextInput, View } from "react-native";
import { useNumberText } from "../shared/number.js";
import { Field } from "./Field.js";
import { nativeStyles } from "./ui.js";
/** The keypads for decimals have no minus. */
const SIGNED_KEYBOARD = Platform.select({ ios: "numbers-and-punctuation", default: "numeric" });
const useStyles = nativeStyles((colors) => StyleSheet.create({
    group: { gap: 4 },
    label: { color: colors.labelSecondary, fontSize: 14 },
    unit: { color: colors.labelSecondary, fontSize: 16, paddingRight: 10 },
    message: { color: colors.red, fontSize: 13 },
    locked: { opacity: 0.5 },
}));
/** A field to type a number in, with a unit and limits. */
export function NumberField({ label, value, onChange, min = -Infinity, max = Infinity, unit, locale = "de-DE", required = false, disabled = false, id, texts, }) {
    const own = useId();
    const styles = useStyles();
    const { text, message, type, leave } = useNumberText({ value, onChange, min, max, locale, required, texts });
    return (_jsxs(View, { style: [styles.group, disabled && styles.locked], children: [_jsx(Text, { style: styles.label, children: label }), _jsx(Field, { children: (input) => (_jsxs(_Fragment, { children: [_jsx(TextInput, { ...input, id: id ?? own, value: text, onChangeText: type, onBlur: () => {
                                input.onBlur();
                                leave();
                            }, keyboardType: min >= 0 ? "decimal-pad" : SIGNED_KEYBOARD, autoComplete: "off", editable: !disabled, "aria-disabled": disabled, "aria-label": unit ? `${label}, ${unit}` : label }), unit ? _jsx(Text, { style: styles.unit, children: unit }) : null] })) }), message ? (_jsx(Text, { style: styles.message, role: "alert", "aria-live": "polite", children: message })) : null] }));
}
