import { type ButtonSize, type ButtonVariant } from "./Button.js";
type Props = {
    /** The text that goes to the clipboard when the button is pressed. */
    text: string;
    /** Label while idle; German default like the rest of the lib. */
    label?: string;
    /** Label for the short confirmation after a successful copy. */
    copiedLabel?: string;
    /** Label for the short notice after a failed copy. */
    failedLabel?: string;
    /** How long the confirmation stays, in milliseconds. */
    feedbackMs?: number;
    variant?: ButtonVariant;
    size?: ButtonSize;
};
/** Copies `text` and shows `copiedLabel` (or `failedLabel`) for a moment. The button does not shrink meanwhile. */
export declare function CopyButton({ text, label, copiedLabel, failedLabel, feedbackMs, variant, size, }: Props): import("react").JSX.Element;
export {};
