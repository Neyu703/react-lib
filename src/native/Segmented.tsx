import { useEffect, useRef, useState } from "react";
import { Animated, Platform, Pressable, StyleSheet, Text, View } from "react-native";

import type { SegmentedContract } from "../shared/contracts.js";
import { NO_SELECT } from "./feedback.js";
import { useLineLimit } from "./largeText.js";
import { EASE_IN_OUT, NATIVE_DRIVER, OPEN_MS, useReducedMotion } from "./motion.js";
import { nativeStyles } from "./ui.js";

const FRAME = 3;

const useStyles = nativeStyles((colors) =>
  StyleSheet.create({
    group: { flexDirection: "row", padding: FRAME, borderRadius: 11, backgroundColor: colors.separator },
    segment: { flex: 1, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, alignItems: "center", justifyContent: "center" },
    marker: { position: "absolute", top: FRAME, bottom: FRAME, left: FRAME, borderRadius: 8, backgroundColor: colors.tint },
    text: {
      color: colors.label,
      textAlign: "center",
      // The marker reaches the new option a moment after the press.
      ...Platform.select({ web: { transitionProperty: "color", transitionDuration: "200ms" }, default: {} }),
      ...NO_SELECT,
    },
    chosen: { color: colors.onTint, fontWeight: "600" },
  }),
);

/** Two to four short options side by side; the marker slides to the chosen one and hides when none is. */
export function Segmented<T extends string>({ id, label, options, value, onPick, scale = 1 }: SegmentedContract<T> & { scale?: number }) {
  const styles = useStyles();
  const lineLimit = useLineLimit();
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const at = options.findIndex(([key]) => key === value);
  const position = useRef(new Animated.Value(at)).current;
  const segmentWidth = Math.max(0, width - FRAME * 2) / options.length;

  useEffect(() => {
    Animated.timing(position, {
      toValue: at,
      duration: reduced ? 0 : OPEN_MS,
      easing: EASE_IN_OUT,
      useNativeDriver: NATIVE_DRIVER,
    }).start();
  }, [at, reduced, position]);

  return (
    <View id={id} style={styles.group} onLayout={(event) => setWidth(event.nativeEvent.layout.width)} role="radiogroup" aria-label={label}>
      {segmentWidth > 0 && at >= 0 && (
        <Animated.View
          testID="segment-marker"
          style={[styles.marker, { width: segmentWidth, transform: [{ translateX: Animated.multiply(position, segmentWidth) }] }]}
        />
      )}
      {options.map(([key, text]) => (
        <Pressable key={key} style={[styles.segment, { minHeight: 40 * scale }]} onPress={() => onPick(key)} role="radio" aria-checked={key === value}>
          <Text style={[styles.text, key === value && styles.chosen, { fontSize: 14 * scale }]} numberOfLines={lineLimit}>
            {text}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
