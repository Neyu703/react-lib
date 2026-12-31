import { useState, type ReactNode } from "react";
import { Platform, StyleSheet, View, type TextStyle } from "react-native";

import { RADIUS_CONTROL } from "./feedback.js";
import { nativeStyles, useNativeUi } from "./ui.js";

const useStyles = nativeStyles((colors) =>
  StyleSheet.create({
    field: {
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.placeholder,
      borderRadius: RADIUS_CONTROL,
      backgroundColor: colors.bgField,
      paddingRight: 4,
    },
    // Border and outline together read as one 2 px ring.
    focused: {
      borderColor: colors.tintLabel,
      ...Platform.select({ web: { outlineStyle: "solid" as const, outlineWidth: 1, outlineColor: colors.tintLabel }, default: {} }),
    },
    input: {
      flex: 1,
      // A web <input> has a width of its own and would stick out of a narrow dialog.
      minWidth: 0,
      minHeight: 48,
      paddingHorizontal: 14,
      paddingVertical: 12,
      color: colors.label,
      // 16px keeps iOS Safari from zooming into the field.
      fontSize: 16,
      lineHeight: 22,
      ...Platform.select({ web: { outlineStyle: "none", resize: "none" } as object, default: {} }),
    },
  }),
);

/** Spread these onto the `TextInput` inside a `Field`. */
export interface FieldInputProps {
  onFocus: () => void;
  onBlur: () => void;
  style: TextStyle;
  placeholderTextColor: string;
}

/** The frame of a text field; whatever stands in it, such as a paste button, shares its focus ring. */
export function Field({ children }: { children: (input: FieldInputProps) => ReactNode }) {
  const styles = useStyles();
  const { colors } = useNativeUi();
  const [isFocused, setIsFocused] = useState(false);
  return (
    <View style={[styles.field, isFocused && styles.focused]}>
      {children({
        onFocus: () => setIsFocused(true),
        onBlur: () => setIsFocused(false),
        style: styles.input,
        placeholderTextColor: colors.placeholder,
      })}
    </View>
  );
}
