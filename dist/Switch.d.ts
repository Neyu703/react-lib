import type { ReactNode } from "react";
type Props = {
    checked: boolean;
    onChange: (on: boolean) => void;
    id?: string;
    title?: string;
    className?: string;
    children: ReactNode;
};
/** An on/off switch with its text beside it (a checkbox with the role switch). */
export declare function Switch({ checked, onChange, id, title, className, children }: Props): import("react").JSX.Element;
export {};
