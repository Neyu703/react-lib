import { type ReactNode } from "react";
export type Mention = {
    name: string;
    note?: string;
};
export type PromptBarProps = {
    label: string;
    value: string;
    onChange: (value: string) => void;
    onSubmit: (value: string) => void;
    /** While true the send button stops instead. */
    busy?: boolean;
    onStop?: () => void;
    /** Returns the rest of the sentence; it shows greyed out and Tab takes it. */
    suggest?: (value: string) => string;
    /** Offered after an @. */
    mentions?: Mention[];
    placeholder?: string;
    /** Extra buttons left of the send button, e.g. attach. */
    children?: ReactNode;
    disabled?: boolean;
    className?: string;
};
/** The input line of an assistant: grows with the text, completes it and offers mentions as a deck of cards. */
export declare function PromptBar({ label, value, onChange, onSubmit, busy, onStop, suggest, mentions, placeholder, children, disabled, className, }: PromptBarProps): import("react").JSX.Element;
