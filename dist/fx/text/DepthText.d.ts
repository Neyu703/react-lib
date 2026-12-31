export type DepthTextProps = {
    text: string;
    /** Number of layers behind the face. */
    layers?: number;
    /** `block`: one solid extrusion. `echo`: separated outlines. */
    variant?: "block" | "echo";
    className?: string;
};
/** Text with depth that turns with the pointer. */
export declare function DepthText({ text, layers, variant, className }: DepthTextProps): import("react").JSX.Element;
