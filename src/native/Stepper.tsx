import { Pressable, StyleSheet, Text, View } from "react-native";

import type { StepperContract } from "../shared/contracts.js";
import { STEPPER_DELAY_MS, useStepper } from "../shared/useStepper.js";
import { NO_SELECT, RADIUS_CONTROL, withFeedback } from "./feedback.js";
import { nativeStyles, useNativeUi } from "./ui.js";

const useStyles = nativeStyles((colors) =>
  StyleSheet.create({
    stepper: {
      flexDirection: "row",
      alignItems: "center",
      alignSelf: "flex-start",
      borderWidth: 1,
      borderColor: colors.separatorStrong,
      borderRadius: RADIUS_CONTROL,
      backgroundColor: colors.bgField,
    },
    locked: { opacity: 0.5 },
    button: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
    sign: { color: colors.tintLabel, fontSize: 22, lineHeight: 26, ...NO_SELECT },
    value: { minWidth: 56, paddingHorizontal: 4, color: colors.label, fontSize: 16, textAlign: "center", fontVariant: ["tabular-nums"], ...NO_SELECT },
  }),
);

/** Plus and minus around a value. Holding a button repeats and speeds up. A screen reader changes the value by swiping. */
export function Stepper({
  label,
  value,
  onChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  disabled = false,
  id,
  format = String,
  decreaseLabel,
  increaseLabel,
}: StepperContract) {
  const styles = useStyles();
  const { texts } = useNativeUi();
  const { move, repeat, stop } = useStepper({ value, onChange, min, max, step });

  const button = (direction: -1 | 1, name: string, atLimit: boolean) => (
    <Pressable
      style={withFeedback([styles.button, atLimit && !disabled && styles.locked])}
      // On letting go rather than on touching: a finger that scrolls the page changes nothing.
      onPress={() => move(direction)}
      onLongPress={() => repeat(direction, 0)}
      delayLongPress={STEPPER_DELAY_MS}
      onPressOut={stop}
      disabled={disabled || atLimit}
      role="button"
      aria-label={name}
    >
      <Text style={styles.sign}>{direction < 0 ? "−" : "+"}</Text>
    </Pressable>
  );

  return (
    <View id={id} style={[styles.stepper, disabled && styles.locked]}>
      {button(-1, decreaseLabel ?? texts.less, value <= min)}
      <Text
        style={styles.value}
        accessible
        accessibilityRole="adjustable"
        aria-label={label}
        aria-disabled={disabled}
        aria-valuenow={value}
        aria-valuemin={Number.isFinite(min) ? min : undefined}
        aria-valuemax={Number.isFinite(max) ? max : undefined}
        aria-valuetext={format(value)}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={({ nativeEvent }) => {
          if (!disabled) move(nativeEvent.actionName === "increment" ? 1 : -1);
        }}
      >
        {format(value)}
      </Text>
      {button(1, increaseLabel ?? texts.more, value >= max)}
    </View>
  );
}
