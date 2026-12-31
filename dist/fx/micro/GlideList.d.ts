import { type ReactNode } from "react";
export type GlideListProps = {
    label: string;
    /** [value, content, hint?] */
    options: [string, ReactNode, ReactNode?][];
    value: string;
    onChange: (value: string) => void;
    className?: string;
};
/** A list to pick one from, whose highlight glides to whatever you point at or walk to with the arrow keys. */
export declare function GlideList({ label, options, value, onChange, className }: GlideListProps): import("react").JSX.Element;
