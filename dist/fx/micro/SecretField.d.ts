export type SecretFieldProps = {
    label: string;
    value: string;
    /** Without it the field is read only. */
    onChange?: (value: string) => void;
    /** Hides the value again after this long; 0 keeps it shown. */
    hideAfterMs?: number;
    copyable?: boolean;
    revealLabel?: string;
    disabled?: boolean;
    className?: string;
};
/** A password or key field: the eye reveals it with a light sweep, and it hides itself again. */
export declare function SecretField({ label, value, onChange, hideAfterMs, copyable, revealLabel, disabled, className, }: SecretFieldProps): import("react").JSX.Element;
