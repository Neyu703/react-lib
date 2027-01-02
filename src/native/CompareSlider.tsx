import { useRef, useState } from "react";
import { PanResponder, Platform, StyleSheet, Text, View } from "react-native";

import type { CompareSliderContract } from "../shared/contracts.js";
import { AFTER, BEFORE, clampPercent } from "../shared/defaults.js";
import { compareKey, curveAt, useTrail } from "../shared/useCompareSlider.js";
import { TAP_SLOP } from "../shared/useRulerDial.js";
import { NO_SELECT, RADIUS_CONTROL } from "./feedback.js";
import { useReducedMotion } from "./motion.js";
import { nativeStyles } from "./ui.js";

/** React Native cannot clip along a curve: `before` is cut into strips, each ending where the line is at its height. */
const STRIPS = 12;
const HANDLE = 44;

const useStyles = nativeStyles((colors) =>
  StyleSheet.create({
    frame: { alignSelf: "stretch", overflow: "hidden", borderRadius: RADIUS_CONTROL },
    locked: { opacity: 0.45 },
    strip: { position: "absolute", left: 0, overflow: "hidden", backgroundColor: colors.bgCard },
    line: { position: "absolute", width: 3, marginLeft: -1.5, backgroundColor: "#fff" },
    handle: {
      position: "absolute",
      top: "50%",
      width: HANDLE,
      height: HANDLE,
      marginTop: -HANDLE / 2,
      marginLeft: -HANDLE / 2,
      borderRadius: HANDLE / 2,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "#fff",
      boxShadow: "0px 2px 10px rgba(0,0,0,0.45)",
    },
    arrows: { color: "#15233a", fontSize: 18, fontWeight: "700", ...NO_SELECT },
    label: { position: "absolute", top: 8, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, backgroundColor: "rgba(0,0,0,0.65)" },
    labelText: { color: "#fff", fontSize: 13, fontWeight: "600", ...NO_SELECT },
  }),
);

/**
 * Two pictures on top of each other, parted by a line that is dragged sideways; its ends lag behind and swing back.
 * A tap moves the line there, a screen reader changes the value by swiping up and down.
 */
export function CompareSlider({
  label,
  before,
  after,
  value,
  onChange,
  beforeLabel = BEFORE,
  afterLabel = AFTER,
  disabled = false,
  id,
}: CompareSliderContract) {
  const styles = useStyles();
  const reduced = useReducedMotion();
  const position = clampPercent(value);
  const tail = useTrail(position, () => reduced);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const touch = useRef({ at: 0, moved: false });

  const emit = (next: number): void => {
    if (next !== value) onChange(next);
  };
  const latest = useRef({ emit, disabled, width: size.width });
  latest.current = { emit, disabled, width: size.width };

  const [responder] = useState(() => {
    const moveTo = (x: number): void => {
      const { width, emit: report } = latest.current;
      if (width > 0) report(Number(clampPercent((x / width) * 100).toFixed(1)));
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => !latest.current.disabled,
      // A scrolling page gets the gesture back as long as the finger has not moved sideways
      onPanResponderTerminationRequest: () => !touch.current.moved,
      onPanResponderGrant: (event) => {
        touch.current = { at: event.nativeEvent.locationX, moved: false };
      },
      onPanResponderMove: (_, { dx }) => {
        touch.current.moved ||= Math.abs(dx) > TAP_SLOP;
        if (touch.current.moved) moveTo(touch.current.at + dx);
      },
      onPanResponderRelease: (_, { dx }) => moveTo(touch.current.at + dx),
    });
  });

  // react-native-web: a plain View takes no keys unless it is told to
  const keys =
    Platform.OS === "web"
      ? {
          tabIndex: disabled ? (-1 as const) : (0 as const),
          onKeyDown: (event: { key: string; preventDefault: () => void }) => {
            const next = disabled ? null : compareKey(position, event.key);
            if (next === null) return;
            event.preventDefault();
            emit(next);
          },
        }
      : {};

  const stripHeight = size.height / STRIPS;
  const xAt = (share: number): number => (curveAt(position, tail, share) / 100) * size.width;

  return (
    <View
      id={id}
      style={[styles.frame, disabled && styles.locked]}
      accessible
      accessibilityRole="adjustable"
      aria-label={label}
      aria-disabled={disabled}
      aria-valuenow={Math.round(position)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuetext={`${Math.round(position)} % ${beforeLabel}`}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={({ nativeEvent }) => {
        if (!disabled) emit(clampPercent(position + (nativeEvent.actionName === "increment" ? 10 : -10)));
      }}
      onLayout={({ nativeEvent }) => setSize({ width: nativeEvent.layout.width, height: nativeEvent.layout.height })}
      {...keys}
      {...responder.panHandlers}
    >
      {/* Nothing inside takes touches, so that `locationX` is measured from the frame */}
      <View style={{ pointerEvents: "none" }}>
        <View>
          {after}
          <View style={[styles.label, { right: 8 }]}>
            <Text style={styles.labelText}>{afterLabel}</Text>
          </View>
        </View>
        {Array.from({ length: STRIPS }, (_, index) => (
          <View
            key={index}
            style={[styles.strip, { top: index * stripHeight, height: stripHeight + 0.5, width: xAt((index + 0.5) / STRIPS) }]}
            // one copy is enough for a screen reader
            aria-hidden={index > 0}
            importantForAccessibility={index > 0 ? "no-hide-descendants" : "auto"}
          >
            <View style={{ position: "absolute", left: 0, top: -index * stripHeight, width: size.width, height: size.height }}>
              {before}
              <View style={[styles.label, { left: 8 }]}>
                <Text style={styles.labelText}>{beforeLabel}</Text>
              </View>
            </View>
          </View>
        ))}
        {/* Tilted from the top of its strip to the bottom, so that the pieces read as one line */}
        {Array.from({ length: STRIPS }, (_, index) => {
          const from = xAt(index / STRIPS);
          const to = xAt((index + 1) / STRIPS);
          const length = Math.hypot(to - from, stripHeight) + 1;
          return (
            <View
              key={index}
              style={[
                styles.line,
                {
                  top: (index + 0.5) * stripHeight - length / 2,
                  height: length,
                  left: (from + to) / 2,
                  transform: [{ rotate: `${Math.atan2(from - to, stripHeight)}rad` }],
                },
              ]}
            />
          );
        })}
        <View style={[styles.handle, { left: Math.min(size.width - HANDLE / 2, Math.max(HANDLE / 2, (position / 100) * size.width)) }]}>
          <Text style={styles.arrows}>‹ ›</Text>
        </View>
      </View>
    </View>
  );
}
