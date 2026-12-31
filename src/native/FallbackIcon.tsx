import { Text } from "react-native";

import type { NativeIconProps } from "./ui.js";

const GLYPHS: Record<string, string> = {
  clear: "×",
  close: "×",
  search: "⌕",
  expand: "⌄",
  open: "›",
  check: "✓",
  info: "i",
  ok: "✓",
  warning: "!",
  error: "!",
};

/** Plain characters for the lib's own icons, until the app sets its icon set with `configureNativeUi`. */
export function FallbackIcon({ name, size, color }: NativeIconProps) {
  return (
    <Text aria-hidden importantForAccessibility="no" style={{ color, fontSize: size, lineHeight: size }}>
      {GLYPHS[name] ?? "•"}
    </Text>
  );
}
