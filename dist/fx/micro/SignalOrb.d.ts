import { type OrbState } from "./OrbDots.js";
export type SignalOrbProps = {
    state: OrbState;
    /** `blob` is a soft orb, `dots` a swarm of points that moves differently per state. */
    variant?: "blob" | "dots";
    /** Loudness from 0 to 1, for listening and speaking. */
    level?: number;
    label?: string;
    size?: number;
    className?: string;
};
/** An orb that shows what an assistant is doing: it breathes, listens, works, searches or speaks. */
export declare function SignalOrb({ state, variant, level, label, size, className }: SignalOrbProps): import("react").JSX.Element;
