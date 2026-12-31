import { Pressable, StyleSheet, Text, View } from "react-native";

import type { ActionBarContract, BarAction } from "../shared/contracts.js";
import { NO_SELECT, RADIUS_PANEL, withFeedback } from "./feedback.js";
import { Glyph, type NativeIcon } from "./Glyph.js";
import { nativeStyles, useNativeUi } from "./ui.js";

const useStyles = nativeStyles((colors) =>
  StyleSheet.create({
    bar: {
      flexDirection: "row",
      padding: 4,
      backgroundColor: colors.bgRaised,
      borderWidth: 1,
      borderColor: colors.separatorStrong,
      borderRadius: RADIUS_PANEL,
    },
    action: { flex: 1, alignItems: "center", justifyContent: "center", gap: 2, minHeight: 56, paddingHorizontal: 4 },
    locked: { opacity: 0.5 },
    text: { color: colors.tintLabel, fontSize: 12, fontWeight: "600", ...NO_SELECT },
  }),
);

export type NativeBarAction = Omit<BarAction, "icon"> & { icon: NativeIcon };

/** Equal-width actions, icon above text, within reach of the thumb. */
export function ActionBar({ label, actions, disabled = false }: Omit<ActionBarContract, "actions"> & { actions: readonly NativeBarAction[] }) {
  const styles = useStyles();
  const { colors } = useNativeUi();
  return (
    <View style={styles.bar} role="toolbar" aria-label={label}>
      {actions.map((action) => {
        const isLocked = disabled || action.disabled === true;
        return (
          <Pressable
            key={action.id}
            style={withFeedback([styles.action, isLocked && styles.locked])}
            onPress={() => action.onClick()}
            disabled={isLocked}
            role="button"
            aria-label={action.label}
          >
            <Glyph icon={action.icon} size={22} color={colors.tintLabel} />
            <Text style={styles.text} numberOfLines={1}>
              {action.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
