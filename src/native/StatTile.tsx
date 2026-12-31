import { Children, isValidElement, type ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import type { StatTileContract } from "../shared/contracts.js";
import { STAT_ARROWS } from "../shared/defaults.js";
import { RADIUS_PANEL } from "./feedback.js";
import { nativeStyles, useNativeUi } from "./ui.js";

const useStyles = nativeStyles((colors) =>
  StyleSheet.create({
    tile: { gap: 2, padding: 12, borderRadius: RADIUS_PANEL, backgroundColor: colors.bgRaised },
    small: { color: colors.labelSecondary, fontSize: 13, lineHeight: 18 },
    value: { color: colors.label, fontSize: 24, lineHeight: 29, fontWeight: "600", fontVariant: ["tabular-nums"] },
    unit: { color: colors.labelSecondary, fontSize: 14, fontWeight: "400" },
    grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
    cell: { flexGrow: 1, flexBasis: 140 },
  }),
);

/** One key figure with its label and, if wanted, how it changed. */
export function StatTile({ label, value, unit, change, children }: StatTileContract) {
  const styles = useStyles();
  const { colors } = useNativeUi();
  const good = change?.good;
  return (
    <View style={styles.tile}>
      <Text style={styles.small}>{label}</Text>
      <Text style={styles.value}>
        {value}
        {unit ? <Text style={styles.unit}> {unit}</Text> : null}
      </Text>
      {change ? (
        // Named without the arrow, which a screen reader would spell out.
        <Text style={[styles.small, good !== undefined && { color: good ? colors.green : colors.red }]} aria-label={change.text}>
          {STAT_ARROWS[change.direction]} {change.text}
        </Text>
      ) : null}
      {children}
    </View>
  );
}

/** Tiles side by side, as many per row as fit. */
export function StatGrid({ children }: { children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.grid}>
      {Children.toArray(children)
        .filter(isValidElement)
        .map((tile) => (
          <View key={tile.key} style={styles.cell}>
            {tile}
          </View>
        ))}
    </View>
  );
}
