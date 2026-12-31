import type { SwitchContract } from "../shared/contracts.js";
/** The picture of a switch. The row around it takes the press and carries the state for screen readers. */
export declare function SwitchTrack({ checked }: {
    checked: boolean;
}): import("react").JSX.Element;
/** An on/off switch with its text beside it; both are the target. */
export declare function Switch({ checked, onChange, id, disabled, children }: SwitchContract): import("react").JSX.Element;
