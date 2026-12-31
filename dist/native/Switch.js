import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { NO_SELECT, withFeedback } from "./feedback.js";
import { NATIVE_DRIVER, useReducedMotion } from "./motion.js";
import { nativeStyles } from "./ui.js";
const KNOB_TRAVEL = 20;
const SLIDE_MS = 160;
const useStyles = nativeStyles((colors) => StyleSheet.create({
    row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 44 },
    locked: { opacity: 0.5 },
    text: { flexShrink: 1, color: colors.label, fontSize: 16, ...NO_SELECT },
    track: {
        width: 50,
        height: 30,
        borderRadius: 15,
        padding: 3,
        // A text colour, not a hairline: an off switch has to be recognisable at 3:1.
        borderWidth: 1,
        borderColor: colors.labelTertiary,
        backgroundColor: colors.bgRaised,
    },
    trackOn: { backgroundColor: colors.tint, borderColor: colors.tint },
    knob: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.labelTertiary },
    knobOn: { backgroundColor: colors.onTint },
}));
/** The picture of a switch. The row around it takes the press and carries the state for screen readers. */
export function SwitchTrack({ checked }) {
    const styles = useStyles();
    const reduced = useReducedMotion();
    const position = useRef(new Animated.Value(checked ? 1 : 0)).current;
    useEffect(() => {
        Animated.timing(position, { toValue: checked ? 1 : 0, duration: reduced ? 0 : SLIDE_MS, useNativeDriver: NATIVE_DRIVER }).start();
    }, [checked, reduced, position]);
    const translateX = position.interpolate({ inputRange: [0, 1], outputRange: [0, KNOB_TRAVEL] });
    return (_jsx(View, { style: [styles.track, checked && styles.trackOn], children: _jsx(Animated.View, { style: [styles.knob, checked && styles.knobOn, { transform: [{ translateX }] }] }) }));
}
/** An on/off switch with its text beside it; both are the target. */
export function Switch({ checked, onChange, id, disabled = false, children }) {
    const styles = useStyles();
    return (_jsxs(Pressable, { id: id, style: withFeedback([styles.row, disabled && styles.locked]), onPress: () => onChange(!checked), disabled: disabled, role: "switch", "aria-checked": checked, children: [_jsx(SwitchTrack, { checked: checked }), _jsx(Text, { style: styles.text, children: children })] }));
}
