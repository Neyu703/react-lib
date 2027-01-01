import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from "react-native";

import type { ButtonContract } from "../shared/contracts.js";
import { NO_SELECT, RADIUS_CONTROL, withFeedback } from "./feedback.js";
import { Glyph, type NativeIcon } from "./Glyph.js";
import { useLineLimit } from "./largeText.js";
import { nativeStyles, useNativeUi } from "./ui.js";

const SIZES = {
  small: { minHeight: 36, paddingHorizontal: 12, fontSize: 13, icon: 16, hitSlop: 4 },
  normal: { minHeight: 44, paddingHorizontal: 16, fontSize: 15, icon: 18, hitSlop: 0 },
  big: { minHeight: 52, paddingHorizontal: 20, fontSize: 17, icon: 20, hitSlop: 0 },
} as const;

/** Less padding, so that its text lines up with what is around it. */
const PLAIN_PADDING = 8;

const useStyles = nativeStyles((colors) =>
  StyleSheet.create({
    button: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 4, borderRadius: RADIUS_CONTROL },
    primary: { backgroundColor: colors.tint },
    secondary: { backgroundColor: colors.tintSoft },
    danger: { backgroundColor: colors.red },
    "danger-outline": { borderWidth: 1, borderColor: colors.red },
    plain: {},
    locked: { opacity: 0.5 },
    lockedPrimary: { backgroundColor: colors.tintDisabled },
    label: { flexShrink: 1, fontWeight: "600", textAlign: "center", ...NO_SELECT },
  }),
);

export type ButtonProps = ButtonContract & {
  icon?: NativeIcon;
  /** Grows or shrinks the button with a size the user has chosen. */
  scale?: number;
  style?: StyleProp<ViewStyle>;
};

/** A text button with an optional icon. While `loading` a spinner takes the icon's place. */
export function Button({
  variant = "secondary",
  size = "normal",
  scale = 1,
  disabled = false,
  loading = false,
  icon,
  onClick,
  children,
  style,
  "aria-label": name,
}: ButtonProps) {
  const styles = useStyles();
  const lineLimit = useLineLimit();
  const { colors } = useNativeUi();
  const measures = SIZES[size];
  const isLocked = disabled || loading;
  const isSolid = variant === "primary" || variant === "danger";
  const color = isSolid ? colors.onTint : variant === "danger-outline" ? colors.red : colors.tintLabel;
  const lockedLook = variant === "primary" && colors.tintDisabled ? styles.lockedPrimary : styles.locked;
  let sign: ReactNode = null;
  if (loading) sign = <ActivityIndicator size={measures.icon * scale} color={color} />;
  else if (icon) sign = <Glyph icon={icon} size={measures.icon * scale} color={color} />;
  return (
    <Pressable
      style={withFeedback([
        styles.button,
        styles[variant],
        {
          minHeight: measures.minHeight * scale,
          // A plain button keeps its narrow edge at the usual size only, as wider text needs more room.
          paddingHorizontal: variant === "plain" && scale === 1 ? PLAIN_PADDING : measures.paddingHorizontal * scale,
        },
        isLocked && lockedLook,
        style,
      ])}
      onPress={() => onClick?.()}
      disabled={isLocked}
      hitSlop={measures.hitSlop}
      role="button"
      // Spelled out, or an icon's glyph would be read as part of the name.
      aria-label={name ?? (typeof children === "string" ? children : undefined)}
      aria-busy={loading}
    >
      {sign}
      <Text style={[styles.label, { color, fontSize: measures.fontSize * scale }]} numberOfLines={lineLimit}>
        {children}
      </Text>
    </Pressable>
  );
}
