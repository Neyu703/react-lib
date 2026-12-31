import { type ReactNode } from "react";
import { type TextStyle } from "react-native";
/** Spread these onto the `TextInput` inside a `Field`. */
export interface FieldInputProps {
    onFocus: () => void;
    onBlur: () => void;
    style: TextStyle;
    placeholderTextColor: string;
}
/** The frame of a text field; whatever stands in it, such as a paste button, shares its focus ring. */
export declare function Field({ children }: {
    children: (input: FieldInputProps) => ReactNode;
}): import("react").JSX.Element;
