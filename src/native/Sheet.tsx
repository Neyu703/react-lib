import { useRef } from "react";
import { Animated, KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";

import type { SheetContract } from "../shared/contracts.js";
import { SHEET_MAX_WIDTH } from "../shared/defaults.js";
import { IconButton } from "./IconButton.js";
import { usePresence, useReducedMotion } from "./motion.js";
import { nativeStyles, useNativeUi } from "./ui.js";

const SHEET_TRAVEL = 320;
const DIALOG_TRAVEL = 16;
const PADDING_BOTTOM = 16;

const useStyles = nativeStyles((colors) =>
  StyleSheet.create({
    backdrop: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.overlay },
    fill: { flex: 1 },
    area: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
    areaSheet: { justifyContent: "flex-end", padding: 0 },
    dialog: {
      width: "100%",
      maxWidth: 480,
      maxHeight: "88%",
      backgroundColor: colors.bgCard,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.separator,
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: PADDING_BOTTOM,
    },
    tall: { height: "88%" },
    sheet: { maxWidth: "100%", borderWidth: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
    body: { flexShrink: 1 },
    bodyTall: { flex: 1, gap: 8 },
    header: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      minHeight: 52,
      // The close icon sits in a larger target; this puts its drawing on the edge.
      marginRight: -10,
    },
    title: { flex: 1, color: colors.label, fontSize: 20, lineHeight: 26, fontWeight: "700" },
    scroll: { flexGrow: 0 },
    content: { gap: 12, paddingBottom: 4 },
  }),
);

/**
 * A dialog with title and close button: at the bottom edge on a phone, centred on wider windows. It is unmounted after
 * closing, not just hidden: react-native-web's `Modal` can stay visible with old content otherwise.
 */
export function Sheet({ open, onClose, title, closeLabel, tall = false, children }: SheetContract) {
  const styles = useStyles();
  const { bottomInset, texts } = useNativeUi();
  const reduced = useReducedMotion();
  const isSheet = useWindowDimensions().width < SHEET_MAX_WIDTH;
  const { isMounted, progress } = usePresence(open);
  // What to show while closing, when the caller may already have cleared its state.
  const last = useRef({ title, children });
  if (open) last.current = { title, children };
  if (!isMounted) return null;

  const travel = reduced ? 0 : isSheet ? SHEET_TRAVEL : DIALOG_TRAVEL;
  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [travel, 0] });
  return (
    <Modal testID="sheet" visible transparent animationType="none" onRequestClose={onClose}>
      <Animated.View style={[styles.backdrop, { opacity: progress }]} />
      <KeyboardAvoidingView behavior="padding" style={styles.fill}>
        <Pressable testID="sheet-backdrop" style={[styles.area, isSheet && styles.areaSheet]} onPress={onClose} role="none">
          <Animated.View
            style={[
              styles.dialog,
              tall && styles.tall,
              isSheet && [styles.sheet, { paddingBottom: PADDING_BOTTOM + bottomInset }],
              { opacity: progress, transform: [{ translateY }] },
            ]}
          >
            {/* Takes presses on the dialog itself, which would otherwise close it. */}
            <Pressable style={tall ? styles.bodyTall : styles.body} onPress={() => undefined} role="none">
              <View style={styles.header}>
                <Text style={styles.title} numberOfLines={2} role="heading">
                  {last.current.title}
                </Text>
                <IconButton icon="close" label={closeLabel ?? texts.close} onClick={onClose} />
              </View>
              {tall ? (
                last.current.children
              ) : (
                <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                  {last.current.children}
                </ScrollView>
              )}
            </Pressable>
          </Animated.View>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}
