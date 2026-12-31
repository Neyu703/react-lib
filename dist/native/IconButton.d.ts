import { type StyleProp, type ViewStyle } from "react-native";
import { type NativeIcon } from "./Glyph.js";
export interface IconButtonProps {
    icon: NativeIcon;
    /** Names the button for screen readers. */
    label: string;
    onClick?: () => void;
    disabled?: boolean;
    /** Makes it a toggle; on, it stands on the soft tint. */
    "aria-pressed"?: boolean;
    /** Stands on the soft tint without being a toggle, for the one action that matters most here. */
    tinted?: boolean;
    color?: string;
    style?: StyleProp<ViewStyle>;
}
/** A round 44 px target with only an icon. */
export declare function IconButton({ icon, label, onClick, disabled, "aria-pressed": isPressed, tinted, color, style }: IconButtonProps): import("react").JSX.Element;
