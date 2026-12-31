import { type ReactNode } from "react";
export type UndoButtonProps = {
    /** Runs when the time ran out without an undo. Unmounting before that cancels. */
    onCommit: () => void;
    children: ReactNode;
    undoLabel?: string;
    delayMs?: number;
    disabled?: boolean;
    className?: string;
};
/** Acts after a short delay. Meanwhile a fuse burns around the button and a second press takes it back. */
export declare function UndoButton({ onCommit, children, undoLabel, delayMs, disabled, className }: UndoButtonProps): import("react").JSX.Element;
