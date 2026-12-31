import type { MenuEntry } from "./RevealMenu.js";
export type FlowingMenuProps = {
    label: string;
    entries: readonly MenuEntry[];
    className?: string;
};
/** Big rows; a band of running text slides in from the edge the pointer came through and leaves the same way. */
export declare function FlowingMenu({ label, entries, className }: FlowingMenuProps): import("react").JSX.Element;
