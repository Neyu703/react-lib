import { type ReactNode } from "react";
export type ConfirmWaveProps = {
    /** True shows `after`; the wave runs whenever it changes. */
    done: boolean;
    /** The first state, with the button that confirms. */
    children: ReactNode;
    /** The state the wave leads to. */
    after: ReactNode;
    /** Colour of the wave, any CSS colour. */
    color?: string;
    className?: string;
};
/** Confirming sends a wave of colour out from the button: it bends the surface and leaves the next state behind. */
export declare function ConfirmWave({ done, children, after, color, className }: ConfirmWaveProps): import("react").JSX.Element;
