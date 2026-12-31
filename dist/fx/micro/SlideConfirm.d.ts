export type SlideConfirmProps = {
    /** Runs once the thumb reached the end. A returned promise is shown as busy, then done or failed. */
    onConfirm: () => unknown;
    label: string;
    doneLabel?: string;
    errorLabel?: string;
    tone?: "tint" | "danger";
    disabled?: boolean;
    className?: string;
};
/** Slide the thumb to the end to confirm; letting go earlier springs it back. Arrow keys work like on a slider. */
export declare function SlideConfirm({ onConfirm, label, doneLabel, errorLabel, tone, disabled, className, }: SlideConfirmProps): import("react").JSX.Element;
