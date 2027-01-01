import type { SwitchContract } from "../../shared/contracts.js";
type Props = SwitchContract & {
    title?: string;
    className?: string;
    /** squish: a bigger thumb that stretches while pressed and springs over. */
    variant?: "squish";
};
/** An on/off switch with its text beside it (a checkbox with the role switch). */
export declare function Switch({ checked, onChange, id, title, className, disabled, children, variant }: Props): import("react").JSX.Element;
export {};
