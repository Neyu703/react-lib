import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Children, isValidElement } from "react";
import { StyleSheet, Text, View } from "react-native";
import { STAT_ARROWS } from "../shared/defaults.js";
import { RADIUS_PANEL } from "./feedback.js";
import { nativeStyles, useNativeUi } from "./ui.js";
const useStyles = nativeStyles((colors) => StyleSheet.create({
    tile: { gap: 2, padding: 12, borderRadius: RADIUS_PANEL, backgroundColor: colors.bgRaised },
    small: { color: colors.labelSecondary, fontSize: 13, lineHeight: 18 },
    value: { color: colors.label, fontSize: 24, lineHeight: 29, fontWeight: "600", fontVariant: ["tabular-nums"] },
    unit: { color: colors.labelSecondary, fontSize: 14, fontWeight: "400" },
    grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
    cell: { flexGrow: 1, flexBasis: 140 },
}));
/** One key figure with its label and, if wanted, how it changed. */
export function StatTile({ label, value, unit, change, children }) {
    const styles = useStyles();
    const { colors } = useNativeUi();
    const good = change?.good;
    return (_jsxs(View, { style: styles.tile, children: [_jsx(Text, { style: styles.small, children: label }), _jsxs(Text, { style: styles.value, children: [value, unit ? _jsxs(Text, { style: styles.unit, children: [" ", unit] }) : null] }), change ? (_jsxs(Text, { style: [styles.small, good !== undefined && { color: good ? colors.green : colors.red }], "aria-label": change.text, children: [STAT_ARROWS[change.direction], " ", change.text] })) : null, children] }));
}
/** Tiles side by side, as many per row as fit. */
export function StatGrid({ children }) {
    const styles = useStyles();
    return (_jsx(View, { style: styles.grid, children: Children.toArray(children)
            .filter(isValidElement)
            .map((tile) => (_jsx(View, { style: styles.cell, children: tile }, tile.key))) }));
}
