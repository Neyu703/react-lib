import { type ReactNode } from "react";
export type NeonMarkProps = {
    /** A logo, icon or word. SVGs that paint with `currentColor` take the accent colour. */
    children: ReactNode;
    variant?: "neon" | "electric";
    className?: string;
};
/** Lets a mark light up like a neon sign, or crackle like a live wire. */
export declare function NeonMark({ children, variant, className }: NeonMarkProps): import("react").JSX.Element;
