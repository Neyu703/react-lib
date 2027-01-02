import { useRef, useState } from "react";
import { PanResponder, Platform, StyleSheet, Text, View } from "react-native";

import type { RulerDialContract } from "../shared/contracts.js";
import { RULER_GAP, TAP_SLOP, rulerKey, ticksAround, useRulerDial } from "../shared/useRulerDial.js";
import { NO_SELECT, RADIUS_CONTROL } from "./feedback.js";
import { useReducedMotion } from "./motion.js";
import { nativeStyles } from "./ui.js";

/** Room for a label under a long tick. */
const LABEL_WIDTH = 56;

const useStyles = nativeStyles((colors) =>
  StyleSheet.create({
    dial: {
      alignSelf: "stretch",
      alignItems: "center",
      maxWidth: 448,
      paddingTop: 10,
      paddingBottom: 8,
      borderWidth: 1,
      borderColor: colors.separatorStrong,
      borderRadius: RADIUS_CONTROL,
      backgroundColor: colors.bgCard,
    },
    locked: { opacity: 0.45 },
    value: { color: colors.label, fontSize: 28, fontWeight: "700", fontVariant: ["tabular-nums"], ...NO_SELECT },
    scale: { alignSelf: "stretch", height: 44, overflow: "hidden" },
    tick: { position: "absolute", top: 6, left: "50%", marginLeft: -1, width: 2, height: 10, backgroundColor: colors.labelTertiary },
    major: { height: 18, backgroundColor: colors.labelSecondary },
    tickLabel: {
      position: "absolute",
      top: 26,
      left: "50%",
      marginLeft: -LABEL_WIDTH / 2,
      width: LABEL_WIDTH,
      color: colors.labelSecondary,
      fontSize: 12,
      textAlign: "center",
      fontVariant: ["tabular-nums"],
      ...NO_SELECT,
    },
    needle: { position: "absolute", top: 0, left: "50%", marginLeft: -1.5, width: 3, height: 28, borderRadius: 2, backgroundColor: colors.tint },
  }),
);

/**
 * A number ruler under a fixed needle: swipe it, and it coasts on and locks into a number; the needle leans with the
 * speed. A tap takes the number there, a screen reader changes the value by swiping up and down.
 */
export function RulerDial({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  major = 10,
  disabled = false,
  id,
  format = String,
}: RulerDialContract) {
  const styles = useStyles();
  const reduced = useReducedMotion();
  const dial = useRulerDial({ value, onChange, min, max, step, isStill: () => reduced });
  const [width, setWidth] = useState(0);
  const touch = useRef({ at: 0, moved: false });
  const latest = useRef({ dial, disabled, width });
  latest.current = { dial, disabled, width };

  const [responder] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => !latest.current.disabled,
      // A scrolling page gets the gesture back as long as the finger has not moved sideways
      onPanResponderTerminationRequest: () => !touch.current.moved,
      onPanResponderGrant: (event) => {
        touch.current = { at: event.nativeEvent.locationX, moved: false };
        latest.current.dial.grab();
      },
      onPanResponderMove: (_, { dx }) => {
        touch.current.moved ||= Math.abs(dx) > TAP_SLOP;
        if (touch.current.moved) latest.current.dial.drag(dx);
      },
      onPanResponderRelease: () => {
        const { dial: now, width: wide } = latest.current;
        if (touch.current.moved) now.release();
        else now.tap(touch.current.at - wide / 2);
      },
      onPanResponderTerminate: () => latest.current.dial.release(),
    }),
  );

  const chosen = dial.valueAt(Math.round(dial.position));
  // react-native-web: a plain View takes no keys unless it is told to
  const keys =
    Platform.OS === "web"
      ? {
          tabIndex: disabled ? (-1 as const) : (0 as const),
          onKeyDown: (event: { key: string; preventDefault: () => void }) => {
            if (!disabled && rulerKey(dial, event.key)) event.preventDefault();
          },
        }
      : {};

  return (
    <View
      id={id}
      style={[styles.dial, disabled && styles.locked]}
      accessible
      accessibilityRole="adjustable"
      aria-label={label}
      aria-disabled={disabled}
      aria-valuenow={chosen}
      aria-valuemin={min}
      aria-valuemax={dial.valueAt(dial.last)}
      aria-valuetext={format(chosen)}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={({ nativeEvent }) => {
        if (!disabled) dial.nudge(nativeEvent.actionName === "increment" ? 1 : -1);
      }}
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      {...keys}
      {...responder.panHandlers}
    >
      {/* Nothing inside takes touches, so that `locationX` is measured from the dial */}
      <View style={{ alignSelf: "stretch", alignItems: "center", pointerEvents: "none" }}>
        <Text style={styles.value}>{format(chosen)}</Text>
        <View style={styles.scale}>
          {ticksAround(dial.position, dial.last).map((index) => {
            const isMajor = index % major === 0;
            const shift = (index - dial.position) * RULER_GAP;
            return (
              <View key={index}>
                <View style={[styles.tick, isMajor && styles.major, { transform: [{ translateX: shift }] }]} />
                {isMajor ? <Text style={[styles.tickLabel, { transform: [{ translateX: shift }] }]}>{format(dial.valueAt(index))}</Text> : null}
              </View>
            );
          })}
          <View style={[styles.needle, { transformOrigin: "bottom", transform: [{ rotate: `${dial.lean * 20}deg` }] }]} />
        </View>
      </View>
    </View>
  );
}
