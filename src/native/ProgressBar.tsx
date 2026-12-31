import { useEffect, useRef, useState } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";

import type { ProgressBarContract } from "../shared/contracts.js";
import { clampPercent } from "../shared/defaults.js";
import { NATIVE_DRIVER, useReducedMotion } from "./motion.js";
import { nativeStyles } from "./ui.js";

const HEIGHT = 6;
/** A little longer than the usual second between two reports, so the bar hardly stops in between. */
const FOLLOW_MS = 700;
const SWEEP_MS = 1300;
/** Share of the track that the moving piece covers while there is no percentage. */
const SWEEP_SHARE = 0.35;

const useStyles = nativeStyles((colors) =>
  StyleSheet.create({
    track: { width: "100%", backgroundColor: colors.separator, overflow: "hidden" },
    fill: { height: "100%", backgroundColor: colors.tintLabel },
  }),
);

/** A bar for a known share of work (`value`) or, without `value`, a piece that sweeps while work is unknown. */
export function ProgressBar({ value, label, scale = 1 }: ProgressBarContract & { scale?: number }) {
  const styles = useStyles();
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const percent = value === undefined ? undefined : clampPercent(value);
  const filled = useRef(new Animated.Value(percent ?? 0)).current;
  const sweep = useRef(new Animated.Value(0)).current;
  const isSweeping = percent === undefined && !reduced;

  useEffect(() => {
    if (percent === undefined) return;
    Animated.timing(filled, {
      toValue: percent,
      duration: reduced ? 0 : FOLLOW_MS,
      easing: Easing.linear,
      useNativeDriver: NATIVE_DRIVER,
    }).start();
  }, [percent, reduced, filled]);

  useEffect(() => {
    if (!isSweeping) return undefined;
    sweep.setValue(0);
    const loop = Animated.loop(
      Animated.timing(sweep, { toValue: 1, duration: SWEEP_MS, easing: Easing.inOut(Easing.quad), useNativeDriver: NATIVE_DRIVER }),
    );
    loop.start();
    return () => loop.stop();
  }, [isSweeping, sweep]);

  // Moved rather than resized: that needs no layout, and the round end keeps its shape.
  const translateX =
    percent === undefined
      ? sweep.interpolate({ inputRange: [0, 1], outputRange: reduced ? [0, 0] : [-width * SWEEP_SHARE, width] })
      : filled.interpolate({ inputRange: [0, 100], outputRange: [-width, 0] });
  const shape = { borderRadius: (HEIGHT / 2) * scale };
  return (
    <View
      style={[styles.track, shape, { height: HEIGHT * scale }]}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent === undefined ? undefined : Math.round(percent)}
    >
      {width > 0 && (
        <Animated.View
          testID="progress-fill"
          style={[styles.fill, shape, { width: percent === undefined ? width * SWEEP_SHARE : width, transform: [{ translateX }] }]}
        />
      )}
    </View>
  );
}
