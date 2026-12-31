import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { StyleSheet, Text, View } from "react-native";
import { Button } from "./Button.js";
import { RADIUS_CONTROL } from "./feedback.js";
import { nativeStyles, useNativeUi } from "./ui.js";
const useStyles = nativeStyles((colors) => StyleSheet.create({
    bar: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        paddingVertical: 4,
        paddingLeft: 16,
        paddingRight: 8,
        backgroundColor: colors.bgRaised,
        borderWidth: 1,
        borderColor: colors.separatorStrong,
        borderRadius: RADIUS_CONTROL,
    },
    text: { flex: 1, color: colors.label, fontSize: 14 },
}));
/** Says what was just removed and brings it back, in place of a question beforehand. It has no timer: the app takes it away. */
export function UndoBar({ children, onUndo, undoLabel }) {
    const styles = useStyles();
    const { texts } = useNativeUi();
    return (_jsxs(View, { style: styles.bar, "aria-live": "polite", children: [_jsx(Text, { style: styles.text, children: children }), _jsx(Button, { variant: "plain", onClick: onUndo, children: undoLabel ?? texts.undo })] }));
}
