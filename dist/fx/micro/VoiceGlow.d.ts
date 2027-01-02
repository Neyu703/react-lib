import type { ReactNode } from "react";
export type VoiceGlowProps = {
    /** Current loudness from 0 to 1; your recorder measures it, this never touches the microphone. */
    level?: number;
    /** The light is out while false. */
    active?: boolean;
    /** The input field, e.g. a PromptBar. */
    children: ReactNode;
    className?: string;
};
/** A light at the lower edge of an input field that rises with the voice. */
export declare function VoiceGlow({ level, active, children, className }: VoiceGlowProps): import("react").JSX.Element;
