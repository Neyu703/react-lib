import { Animated, Pressable, StyleSheet, Text, View } from "react-native";

import type { CollapsibleContract } from "../shared/contracts.js";
import { NO_SELECT, RADIUS_CONTROL, RADIUS_PANEL, withFeedback } from "./feedback.js";
import { Glyph } from "./Glyph.js";
import { EASE_IN_OUT, OPEN_MS, useSlide } from "./motion.js";
import { Fold } from "./Fold.js";
import { nativeStyles, useNativeUi } from "./ui.js";

const useStyles = nativeStyles((colors) =>
  StyleSheet.create({
    card: { borderRadius: RADIUS_PANEL, backgroundColor: colors.bgCard, paddingHorizontal: 16 },
    head: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 48, borderRadius: RADIUS_CONTROL },
    title: { flex: 1, color: colors.label, fontSize: 16, fontWeight: "600", ...NO_SELECT },
    body: { paddingBottom: 16 },
  }),
);

/** A card that folds shut to its title; the whole title row is the target. The owner keeps the collapsed state. */
export function Collapsible({ collapsed, onToggle, title, id, toggleLabel, children }: CollapsibleContract) {
  const styles = useStyles();
  const { colors, texts } = useNativeUi();
  const turn = useSlide(collapsed ? 0 : 1, OPEN_MS, EASE_IN_OUT);
  const rotate = turn.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "180deg"] });
  return (
    <View id={id} style={styles.card}>
      <Pressable
        style={withFeedback(styles.head)}
        onPress={() => onToggle()}
        role="button"
        aria-expanded={!collapsed}
        // A plain title says it best; an own element has no text to read.
        aria-label={toggleLabel ?? (typeof title === "string" ? title : texts.fold)}
      >
        {typeof title === "string" ? <Text style={styles.title}>{title}</Text> : <View style={styles.title}>{title}</View>}
        <Animated.View style={{ transform: [{ rotate }] }}>
          <Glyph icon="expand" size={20} color={colors.labelTertiary} />
        </Animated.View>
      </Pressable>
      <Fold isOpen={!collapsed} startsOpen>
        <View style={styles.body}>{children}</View>
      </Fold>
    </View>
  );
}
