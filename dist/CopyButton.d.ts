import { type ButtonSize, type ButtonVariant } from "./Button.js";
type Props = {
    /** The text that goes to the clipboard when the button is pressed. */
    text: string;
    /** Label while idle; German default like the rest of the lib. */
    label?: string;
    /** Label for the short confirmation after a successful copy. */
    copiedLabel?: string;
    /** How long the confirmation stays, in milliseconds. */
    feedbackMs?: number;
    variant?: ButtonVariant;
    size?: ButtonSize;
};
/** Copies `text` and shows `copiedLabel` for a moment. A failed copy leaves the button idle. */
export declare function CopyButton({ text, label, copiedLabel, feedbackMs, variant, size, }: Props): import("react").JSX.Element;
export {};
