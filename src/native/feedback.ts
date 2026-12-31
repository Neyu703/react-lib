import { Platform, StyleSheet, type PressableStateCallbackType, type StyleProp, type ViewStyle } from "react-native";

/** On the web a label is selectable like any text; on a control that gets in the way of pressing it. */
export const NO_SELECT = Platform.select({ web: { userSelect: "none" as const }, default: {} });

export const RADIUS_CONTROL = 12;
export const RADIUS_PANEL = 14;

const styles = StyleSheet.create({
  // Only the web blends; it is also the only platform that knows `hovered`.
  base: Platform.select({
    web: { transitionProperty: "opacity, transform, background-color", transitionDuration: "120ms" } as ViewStyle,
    default: {},
  }),
  hovered: { opacity: 0.85 },
  pressed: { opacity: 0.8, transform: [{ scale: 0.97 }] },
});

const isHovered = (state: PressableStateCallbackType): boolean => Boolean((state as { hovered?: boolean }).hovered);

/** `style` of a `Pressable` that dims when hovered and gives way when pressed. */
export const withFeedback =
  (base: StyleProp<ViewStyle>) =>
  (state: PressableStateCallbackType): StyleProp<ViewStyle> => [
    styles.base,
    base,
    isHovered(state) && styles.hovered,
    state.pressed && styles.pressed,
  ];

/** `style` of a `Pressable` that takes one tint when hovered or pressed, for rows with a surface of their own. */
export const withTint =
  (base: StyleProp<ViewStyle>, tint: StyleProp<ViewStyle>) =>
  (state: PressableStateCallbackType): StyleProp<ViewStyle> => [base, (isHovered(state) || state.pressed) && tint];
