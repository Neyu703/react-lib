import type { ActionBarContract } from "../../shared/contracts.js";
/** Equal-width actions, icon above text. */
export declare function ActionBar({ label, actions, disabled, className }: ActionBarContract & {
    className?: string;
}): import("react").JSX.Element;
