export type ProximityTextProps = {
    text: string;
    /** How far the pointer reaches, in pixels. */
    radius?: number;
    className?: string;
};
/**
 * Characters swell towards the pointer. `--fx-near` (0 to 1) on each of them drives weight, size and colour;
 * with a variable font the weight flows, otherwise it steps.
 */
export declare function ProximityText({ text, radius, className }: ProximityTextProps): import("react").JSX.Element;
