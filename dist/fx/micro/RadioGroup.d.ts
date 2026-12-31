import { type ReactNode } from "react";
export type RadioGroupProps = {
    label: string;
    /** [value, content] */
    options: [string, ReactNode][];
    value: string;
    onChange: (value: string) => void;
    disabled?: boolean;
    className?: string;
};
/** Radio buttons whose dot wobbles like jelly when picked. */
export declare function RadioGroup({ label, options, value, onChange, disabled, className }: RadioGroupProps): import("react").JSX.Element;
