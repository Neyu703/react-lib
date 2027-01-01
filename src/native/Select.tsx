import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import type { SelectContract } from "../shared/contracts.js";
import { NO_SELECT, RADIUS_CONTROL, withFeedback, withTint } from "./feedback.js";
import { Glyph } from "./Glyph.js";
import { useIsLargeText, useLineLimit } from "./largeText.js";
import { Sheet } from "./Sheet.js";
import { nativeStyles, useNativeUi } from "./ui.js";

const useStyles = nativeStyles((colors) =>
  StyleSheet.create({
    field: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      paddingVertical: 4,
      borderWidth: 1,
      borderColor: colors.separatorStrong,
      borderRadius: RADIUS_CONTROL,
      backgroundColor: colors.bgField,
    },
    locked: { opacity: 0.5 },
    label: { color: colors.labelSecondary, ...NO_SELECT },
    value: { flex: 1, color: colors.label, textAlign: "right", ...NO_SELECT },
    texts: { flexGrow: 1, flexShrink: 1, flexDirection: "row", alignItems: "center", gap: 8 },
    textsLarge: { flexDirection: "column", alignItems: "stretch", gap: 2 },
    valueLarge: { flexGrow: 0, flexShrink: 1, flexBasis: "auto", textAlign: "left" },
    option: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      minHeight: 48,
      paddingHorizontal: 12,
      // Lets the tint reach beyond the text, which stays in line with the title.
      marginHorizontal: -12,
      borderRadius: RADIUS_CONTROL,
    },
    optionActive: { backgroundColor: colors.tintSoft },
    optionText: { flex: 1, color: colors.label, fontSize: 16, ...NO_SELECT },
    optionChosen: { color: colors.tintLabel, fontWeight: "600" },
  }),
);

/** A field that names what is chosen and opens the list of options in a `Sheet`. */
export function Select<T extends string>({
  id,
  label,
  value,
  onChange,
  options,
  disabled = false,
  scale = 1,
  closeLabel,
}: SelectContract<T> & { scale?: number; closeLabel?: string }) {
  const styles = useStyles();
  const isLarge = useIsLargeText();
  const lineLimit = useLineLimit();
  const { colors } = useNativeUi();
  const [isOpen, setIsOpen] = useState(false);
  const chosen = options.find(([key]) => key === value)?.[1] ?? "";
  const fontSize = 15 * scale;
  return (
    <>
      <Pressable
        id={id}
        style={withFeedback([styles.field, { minHeight: 48 * scale, paddingHorizontal: 14 * scale }, disabled && styles.locked])}
        onPress={() => setIsOpen(true)}
        disabled={disabled}
        role="button"
        aria-label={`${label}: ${chosen}`}
        aria-expanded={isOpen}
      >
        <View style={[styles.texts, isLarge && styles.textsLarge]}>
          <Text style={[styles.label, { fontSize }]}>{label}</Text>
          <Text style={[styles.value, isLarge && styles.valueLarge, { fontSize }]} numberOfLines={lineLimit}>
            {chosen}
          </Text>
        </View>
        <Glyph icon="expand" size={16 * scale} color={colors.labelTertiary} />
      </Pressable>
      <Sheet open={isOpen} onClose={() => setIsOpen(false)} title={label} closeLabel={closeLabel}>
        <View role="menu">
          {options.map(([key, text, isLocked = false]) => (
            <Pressable
              key={key}
              style={withTint([styles.option, isLocked && styles.locked], styles.optionActive)}
              onPress={() => {
                onChange(key);
                setIsOpen(false);
              }}
              disabled={isLocked}
              role="menuitem"
              aria-label={text}
              aria-selected={key === value}
            >
              <Text style={[styles.optionText, key === value && styles.optionChosen]}>{text}</Text>
              {key === value && <Glyph icon="check" size={20} color={colors.tintLabel} />}
            </Pressable>
          ))}
        </View>
      </Sheet>
    </>
  );
}
