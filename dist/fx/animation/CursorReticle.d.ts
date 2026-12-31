import { type ReactNode } from "react";
export type CursorReticleProps = {
    children: ReactNode;
    /** `lock`: corners that snap around targets. `crosshair`: two lines through the pointer. */
    variant?: "lock" | "crosshair";
    /** What `lock` snaps to. Keyboard focus on a target locks it as well. */
    targets?: string;
    className?: string;
};
export declare function CursorReticle({ children, variant, targets, className, }: CursorReticleProps): import("react").JSX.Element;
