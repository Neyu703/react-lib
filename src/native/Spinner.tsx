import { ActivityIndicator } from "react-native";

import type { SpinnerContract } from "../shared/contracts.js";
import { useNativeUi } from "./ui.js";

/** The system's rotating ring that says it is busy. */
export function Spinner({ label, small = false }: SpinnerContract) {
  const { colors, texts } = useNativeUi();
  return <ActivityIndicator size={small ? "small" : "large"} color={colors.tintLabel} role="progressbar" aria-label={label ?? texts.loading} />;
}
