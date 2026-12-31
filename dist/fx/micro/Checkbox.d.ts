import type { ReactNode } from "react";
export type CheckboxProps = {
    checked: boolean;
    onChange: (checked: boolean) => void;
    children: ReactNode;
    /** Strikes the text through once ticked, for to-do lists. */
    strike?: boolean;
    disabled?: boolean;
    className?: string;
};
/** A checkbox that squashes and springs while its tick draws itself. */
export declare function Checkbox({ checked, onChange, children, strike, disabled, className }: CheckboxProps): import("react").JSX.Element;
