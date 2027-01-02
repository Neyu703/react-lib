export type OrbState = "idle" | "listening" | "thinking" | "searching" | "speaking";
/** The swarm of SignalOrb: each state moves the dots in its own way. */
export declare function OrbDots({ state, level }: {
    state: OrbState;
    level: number;
}): import("react").JSX.Element;
