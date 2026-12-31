export type SignalOrbProps = {
    state: "idle" | "listening" | "thinking" | "speaking";
    /** Loudness from 0 to 1, for listening and speaking. */
    level?: number;
    label?: string;
    size?: number;
    className?: string;
};
/** A soft orb that shows what an assistant is doing: it breathes, listens, swirls or pulses. */
export declare function SignalOrb({ state, level, label, size, className }: SignalOrbProps): import("react").JSX.Element;
