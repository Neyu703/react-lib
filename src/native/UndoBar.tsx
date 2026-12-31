import { StyleSheet, Text, View } from "react-native";

import type { UndoBarContract } from "../shared/contracts.js";
import { Button } from "./Button.js";
import { RADIUS_CONTROL } from "./feedback.js";
import { nativeStyles, useNativeUi } from "./ui.js";

const useStyles = nativeStyles((colors) =>
  StyleSheet.create({
    bar: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      paddingVertical: 4,
      paddingLeft: 16,
      paddingRight: 8,
      backgroundColor: colors.bgRaised,
      borderWidth: 1,
      borderColor: colors.separatorStrong,
      borderRadius: RADIUS_CONTROL,
    },
    text: { flex: 1, color: colors.label, fontSize: 14 },
  }),
);

/** Says what was just removed and brings it back, in place of a question beforehand. It has no timer: the app takes it away. */
export function UndoBar({ children, onUndo, undoLabel }: UndoBarContract) {
  const styles = useStyles();
  const { texts } = useNativeUi();
  return (
    <View style={styles.bar} aria-live="polite">
      <Text style={styles.text}>{children}</Text>
      <Button variant="plain" onClick={onUndo}>
        {undoLabel ?? texts.undo}
      </Button>
    </View>
  );
}
