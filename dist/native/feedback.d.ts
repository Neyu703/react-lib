import { type PressableStateCallbackType, type StyleProp, type ViewStyle } from "react-native";
/** On the web a label is selectable like any text; on a control that gets in the way of pressing it. */
export declare const NO_SELECT: {
    userSelect: "none";
} | {
    userSelect?: undefined;
};
export declare const RADIUS_CONTROL = 12;
export declare const RADIUS_PANEL = 14;
/** `style` of a `Pressable` that dims when hovered and gives way when pressed. */
export declare const withFeedback: (base: StyleProp<ViewStyle>) => (state: PressableStateCallbackType) => StyleProp<ViewStyle>;
/** `style` of a `Pressable` that takes one tint when hovered or pressed, for rows with a surface of their own. */
export declare const withTint: (base: StyleProp<ViewStyle>, tint: StyleProp<ViewStyle>) => (state: PressableStateCallbackType) => StyleProp<ViewStyle>;
