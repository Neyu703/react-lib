import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from "react-native";

import { withFeedback } from "./feedback.js";
import { Glyph, type NativeIcon } from "./Glyph.js";
import { nativeStyles, useNativeUi } from "./ui.js";

const useStyles = nativeStyles((colors) =>
  StyleSheet.create({
    button: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
    tinted: { backgroundColor: colors.tintSoft },
    locked: { opacity: 0.5 },
  }),
);

export interface IconButtonProps {
  icon: NativeIcon;
  /** Names the button for screen readers. */
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  /** Makes it a toggle; on, it stands on the soft tint. */
  "aria-pressed"?: boolean;
  /** Stands on the soft tint without being a toggle, for the one action that matters most here. */
  tinted?: boolean;
  color?: string;
  style?: StyleProp<ViewStyle>;
}

/** A round 44 px target with only an icon. */
export function IconButton({ icon, label, onClick, disabled = false, "aria-pressed": isPressed, tinted = isPressed, color, style }: IconButtonProps) {
  const styles = useStyles();
  const { colors } = useNativeUi();
  return (
    <Pressable
      style={withFeedback([styles.button, tinted && styles.tinted, disabled && styles.locked, style])}
      onPress={() => onClick?.()}
      disabled={disabled}
      role="button"
      aria-label={label}
      aria-selected={isPressed}
    >
      <Glyph icon={icon} size={22} color={color ?? (tinted ? colors.tintLabel : colors.labelSecondary)} />
    </Pressable>
  );
}
