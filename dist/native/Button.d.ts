import { type StyleProp, type ViewStyle } from "react-native";
import type { ButtonContract } from "../shared/contracts.js";
import { type NativeIcon } from "./Glyph.js";
export type ButtonProps = ButtonContract & {
    icon?: NativeIcon;
    /** Grows or shrinks the button with a size the user has chosen. */
    scale?: number;
    style?: StyleProp<ViewStyle>;
};
/** A text button with an optional icon. While `loading` a spinner takes the icon's place. */
export declare function Button({ variant, size, scale, disabled, loading, icon, onClick, children, style, "aria-label": name, }: ButtonProps): import("react").JSX.Element;
