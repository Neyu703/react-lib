import { type ReactNode } from "react";
import type { StackCard } from "./CardStack.js";
export type FolderProps = {
    /** Name on the folder and of its button. */
    label: string;
    /** Up to three papers peek out and fan when the folder opens. */
    papers: readonly StackCard[];
    onSelect?: (id: string) => void;
    icon?: ReactNode;
    className?: string;
};
/** A folder that opens on click and fans out its first three papers. */
export declare function Folder({ label, papers, onSelect, icon, className }: FolderProps): import("react").JSX.Element;
