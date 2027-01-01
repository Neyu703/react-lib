import type { UndoBarContract } from "../../shared/contracts.js";
/** Says what was just removed and brings it back, in place of a question beforehand. It has no timer: the app takes it away. */
export declare function UndoBar({ children, onUndo, undoLabel, className }: UndoBarContract & {
    className?: string;
}): import("react").JSX.Element;
