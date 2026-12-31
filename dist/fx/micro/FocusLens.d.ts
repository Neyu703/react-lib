import type { ReactNode } from "react";
export type FocusLensProps = {
    items: {
        key: string;
        content: ReactNode;
    }[];
    className?: string;
};
/** A list where whatever you point at or tab to stays sharp while the rest steps back. */
export declare function FocusLens({ items, className }: FocusLensProps): import("react").JSX.Element;
