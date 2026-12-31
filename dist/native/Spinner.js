import { jsx as _jsx } from "react/jsx-runtime";
import { ActivityIndicator } from "react-native";
import { useNativeUi } from "./ui.js";
/** The system's rotating ring that says it is busy. */
export function Spinner({ label, small = false }) {
    const { colors, texts } = useNativeUi();
    return _jsx(ActivityIndicator, { size: small ? "small" : "large", color: colors.tintLabel, role: "progressbar", "aria-label": label ?? texts.loading });
}
