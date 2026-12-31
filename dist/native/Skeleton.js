import { Fragment as _Fragment, jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";
import { NATIVE_DRIVER, useReducedMotion } from "./motion.js";
import { nativeStyles, useNativeUi } from "./ui.js";
/** An answer that arrives quickly never flashes a placeholder. */
const APPEAR_AFTER_MS = 150;
const PULSE_MS = 800;
const LINE_HEIGHT = 14;
const useStyles = nativeStyles((colors) => StyleSheet.create({
    block: { height: LINE_HEIGHT, borderRadius: 4, backgroundColor: colors.separatorStrong },
    lines: { gap: 8 },
    row: { flexDirection: "row", gap: 8 },
    cell: { flex: 1 },
}));
/** One placeholder block, sized like the content it stands for. Screen readers skip it; `Loading` speaks for it. */
export function Skeleton({ width = "100%", height, radius, circle = false, }) {
    const styles = useStyles();
    const reduced = useReducedMotion();
    const opacity = useRef(new Animated.Value(0)).current;
    useEffect(() => {
        const fade = (toValue, delay = 0) => Animated.timing(opacity, { toValue, delay, duration: reduced ? 0 : PULSE_MS, easing: Easing.inOut(Easing.quad), useNativeDriver: NATIVE_DRIVER });
        const appear = fade(1, APPEAR_AFTER_MS);
        const animation = reduced ? appear : Animated.sequence([appear, Animated.loop(Animated.sequence([fade(0.6), fade(1)]))]);
        animation.start();
        return () => animation.stop();
    }, [opacity, reduced]);
    return (_jsx(Animated.View, { testID: "skeleton", "aria-hidden": true, style: [styles.block, { width, opacity }, circle && { height: width, borderRadius: 999 }, height !== undefined && { height }, radius !== undefined && { borderRadius: radius }] }));
}
/** Lines of text; the last one is shorter, like the end of a paragraph. */
export function SkeletonLines({ lines = 3, lastWidth = "60%" }) {
    const styles = useStyles();
    return (_jsx(View, { style: styles.lines, children: Array.from({ length: lines }, (_, at) => (_jsx(Skeleton, { width: at === lines - 1 && lines > 1 ? lastWidth : "100%" }, at))) }));
}
/** Blocks for a list or a row of cards: `columns` blocks per row, `rows` rows. */
export function SkeletonGrid({ rows = 4, columns = 1, cellHeight = 18 }) {
    const styles = useStyles();
    return (_jsx(View, { style: styles.lines, children: Array.from({ length: rows }, (_row, row) => (_jsx(View, { style: styles.row, children: Array.from({ length: columns }, (_cell, column) => (_jsx(View, { style: styles.cell, children: _jsx(Skeleton, { height: cellHeight }) }, column))) }, row))) }));
}
/** Shows `fallback` (default: three lines) while `loading`, announced as busy, and the children afterwards. */
export function Loading({ loading, fallback, label, children }) {
    const { texts } = useNativeUi();
    if (!loading)
        return _jsx(_Fragment, { children: children });
    return (_jsx(View, { role: "status", "aria-busy": true, "aria-label": label ?? texts.loading, children: fallback ?? _jsx(SkeletonLines, {}) }));
}
