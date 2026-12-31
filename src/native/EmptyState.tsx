import { StyleSheet, Text, View } from "react-native";

import type { EmptyStateContract } from "../shared/contracts.js";
import { Glyph, type NativeIcon } from "./Glyph.js";
import { nativeStyles, useNativeUi } from "./ui.js";

const useStyles = nativeStyles((colors) =>
  StyleSheet.create({
    state: { alignItems: "center", gap: 8, paddingVertical: 32, paddingHorizontal: 24 },
    title: { color: colors.label, fontSize: 17, fontWeight: "600", textAlign: "center" },
    text: { maxWidth: 320, color: colors.labelSecondary, fontSize: 14, lineHeight: 20, textAlign: "center", marginBottom: 4 },
  }),
);

/** Fills a list or page that has nothing to show yet, and offers the next step. */
export function EmptyState({ title, children, icon, action, level = 3 }: Omit<EmptyStateContract, "icon"> & { icon?: NativeIcon }) {
  const styles = useStyles();
  const { colors } = useNativeUi();
  return (
    <View style={styles.state}>
      {icon ? <Glyph icon={icon} size={36} color={colors.placeholder} /> : null}
      <Text style={styles.title} role="heading" aria-level={level} aria-live="polite">
        {title}
      </Text>
      {typeof children === "string" ? <Text style={styles.text}>{children}</Text> : children}
      {action}
    </View>
  );
}
