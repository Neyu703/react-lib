export type CodeInputProps = {
    label: string;
    value: string;
    onChange: (value: string) => void;
    /** Runs when the last slot gets filled. */
    onComplete?: (value: string) => void;
    length?: number;
    /** digits (default) or letters and digits, shown in capitals. */
    kind?: "digits" | "letters";
    /** Shakes the slots and marks them; say why in your own text. */
    invalid?: boolean;
    disabled?: boolean;
    className?: string;
};
/** One-time code in separate slots. It is a single input underneath, so paste, autofill and screen readers work. */
export declare function CodeInput({ label, value, onChange, onComplete, length, kind, invalid, disabled, className, }: CodeInputProps): import("react").JSX.Element;
