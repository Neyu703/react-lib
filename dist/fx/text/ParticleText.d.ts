export type ParticleTextProps = {
    text: string;
    /** Distance between two particles in pixels; smaller means more of them. */
    gap?: number;
    className?: string;
};
/** The text made of dots that fly into place and give way to the pointer. */
export declare function ParticleText({ text, gap, className }: ParticleTextProps): import("react").JSX.Element;
