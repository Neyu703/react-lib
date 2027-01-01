import { StyleSheet, Text, View } from "react-native";

import type { NoticeContract } from "../shared/contracts.js";
import { isUrgent } from "../shared/defaults.js";
import { Button } from "./Button.js";
import { Glyph } from "./Glyph.js";
import { IconButton } from "./IconButton.js";
import { nativeStyles, useNativeUi } from "./ui.js";

const useStyles = nativeStyles((colors) =>
  StyleSheet.create({
    notice: { flexDirection: "row", gap: 8 },
    // The controls are taller than one line of text.
    withControls: { alignItems: "center" },
    // Without a minimum of 0 a browser would not break a long word, such as an address.
    text: { flex: 1, minWidth: 0, color: colors.label, fontSize: 14, lineHeight: 19 },
  }),
);

/** One message with a tone; the icon carries the colour, the text stays readable. */
export function Notice({ tone, children, action, onDismiss, dismissLabel }: NoticeContract) {
  const styles = useStyles();
  const { colors, texts } = useNativeUi();
  const color = { info: colors.labelTertiary, ok: colors.green, warning: colors.orange, error: colors.red }[tone];
  return (
    <View style={[styles.notice, (action || onDismiss) && styles.withControls]}>
      <Glyph icon={tone} size={18} color={color} />
      <Text style={styles.text} role={isUrgent(tone) ? "alert" : undefined} aria-live="polite">
        {children}
      </Text>
      {action && (
        <Button size="small" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
      {onDismiss && <IconButton icon="close" label={dismissLabel ?? texts.close} onClick={onDismiss} />}
    </View>
  );
}
