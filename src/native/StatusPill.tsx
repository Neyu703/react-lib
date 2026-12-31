import { StyleSheet, Text, View } from "react-native";

import type { StatusPillContract } from "../shared/contracts.js";
import { nativeStyles, useNativeUi } from "./ui.js";

const useStyles = nativeStyles(() =>
  StyleSheet.create({
    pill: { alignSelf: "flex-start", paddingVertical: 2, paddingHorizontal: 10, borderRadius: 999, overflow: "hidden" },
    // A layer of its own, as a colour of the app may come in any notation and cannot be thinned here.
    wash: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, opacity: 0.18 },
    text: { fontSize: 12, lineHeight: 18, fontWeight: "600" },
  }),
);

/** A small coloured pill for a state (ok, warning, failure, neutral). */
export function StatusPill({ tone, live = false, children }: StatusPillContract) {
  const styles = useStyles();
  const { colors } = useNativeUi();
  const color = { ok: colors.green, warn: colors.orange, fail: colors.red, neutral: colors.labelSecondary }[tone];
  return (
    <View style={styles.pill} role={live ? "status" : undefined} aria-live={live ? "polite" : undefined}>
      <View style={[styles.wash, { backgroundColor: color }]} />
      <Text style={[styles.text, { color }]} numberOfLines={1}>
        {children}
      </Text>
    </View>
  );
}
