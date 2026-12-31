import { type ReactNode } from "react";
export type TextTrailProps = {
    children: ReactNode;
    /** The word that is left behind. */
    text: string;
    /** Pixels the pointer travels between two copies. */
    spacing?: number;
    className?: string;
};
/** The pointer leaves copies of a word behind that drift off and fade. */
export declare function TextTrail({ children, text, spacing, className }: TextTrailProps): import("react").JSX.Element;
