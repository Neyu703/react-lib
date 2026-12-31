/** Width of the rim that bends what lies behind, in px. */
export declare const GLASS_RIM = 18;
/** The displacement map of a lens as an SVG data URI: red bends sideways, blue up and down, and the grey middle
 *  (no displacement) leaves only a rim that refracts. */
export declare function glassMap(width: number, height: number, radius: number): string;
