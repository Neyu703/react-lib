import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { StyleSheet, TextInput, View } from "react-native";
import { CLEAR_SEARCH } from "../shared/defaults.js";
import { Field } from "./Field.js";
import { Glyph } from "./Glyph.js";
import { IconButton } from "./IconButton.js";
import { useNativeUi } from "./ui.js";
const styles = StyleSheet.create({ sign: { marginLeft: 14 } });
/** A search field with a magnifier and a button that empties it. */
export function SearchField({ id, label, value, onChange, placeholder = label, clearLabel = `${label}: ${CLEAR_SEARCH}` }) {
    const { colors } = useNativeUi();
    return (_jsx(Field, { children: (input) => (_jsxs(_Fragment, { children: [_jsx(View, { style: styles.sign, children: _jsx(Glyph, { icon: "search", size: 18, color: colors.labelTertiary }) }), _jsx(TextInput, { ...input, id: id, value: value, onChangeText: onChange, placeholder: placeholder, "aria-label": label, autoCapitalize: "none", autoCorrect: false, returnKeyType: "search", clearButtonMode: "never" }), value !== "" && _jsx(IconButton, { icon: "clear", label: clearLabel, onClick: () => onChange("") })] })) }));
}
