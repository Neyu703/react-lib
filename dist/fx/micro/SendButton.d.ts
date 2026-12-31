export type SendButtonProps = {
    /** A returned promise is shown as busy, then done or failed. */
    onSend: () => unknown;
    label?: string;
    busyLabel?: string;
    doneLabel?: string;
    errorLabel?: string;
    /** plane: the plane takes off. fold: the button folds into it. sling: pull back and let go, a press works too. */
    variant?: "plane" | "fold" | "sling";
    disabled?: boolean;
    className?: string;
};
/** A send button that shows where the message went: it takes off, then lands as a tick or a cross. */
export declare function SendButton({ onSend, label, busyLabel, doneLabel, errorLabel, variant, disabled, className, }: SendButtonProps): import("react").JSX.Element;
