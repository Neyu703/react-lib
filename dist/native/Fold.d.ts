import { type ReactNode } from "react";
/**
 * Folds its content open and shut, so that nothing below it jumps. While it closes it keeps showing the last content,
 * even if the caller has none left. `startsOpen` skips the first opening.
 */
export declare function Fold({ isOpen, startsOpen, onClosed, children, }: {
    isOpen: boolean;
    startsOpen?: boolean;
    onClosed?: () => void;
    children: ReactNode;
}): import("react").JSX.Element | null;
