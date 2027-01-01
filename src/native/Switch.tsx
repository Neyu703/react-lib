import { Animated, Pressable, StyleSheet, Text, View } from "react-native";

import type { SwitchContract } from "../shared/contracts.js";
import { NO_SELECT, withFeedback } from "./feedback.js";
import { useSlide } from "./motion.js";
import { nativeStyles } from "./ui.js";

const KNOB_TRAVEL = 20;
const SLIDE_MS = 160;

const useStyles = nativeStyles((colors) =>
  StyleSheet.create({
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
  }),
);

/** The picture of a switch. The row around it takes the press and carries the state for screen readers. */
export function SwitchTrack({ checked }: { checked: boolean }) {
  const styles = useStyles();
  const position = useSlide(checked ? 1 : 0, SLIDE_MS);
  const translateX = position.interpolate({ inputRange: [0, 1], outputRange: [0, KNOB_TRAVEL] });
  return (
    <View style={[styles.track, checked && styles.trackOn]}>
      <Animated.View style={[styles.knob, checked && styles.knobOn, { transform: [{ translateX }] }]} />
    </View>
  );
}

/** An on/off switch with its text beside it; both are the target. */
export function Switch({ checked, onChange, id, disabled = false, children }: SwitchContract) {
  const styles = useStyles();
  return (
    <Pressable
      id={id}
      style={withFeedback([styles.row, disabled && styles.locked])}
      onPress={() => onChange(!checked)}
      disabled={disabled}
      role="switch"
      aria-checked={checked}
    >
      <SwitchTrack checked={checked} />
      <Text style={styles.text}>{children}</Text>
    </Pressable>
  );
}
