/** Rows of `#rrggbb` colours, `null` where the image is see-through. */
export type PixelGrid = readonly (readonly (string | null)[])[];
/** What a pattern needs of a sprite, four bytes per pixel: tone, edge class, unused, body. */
export interface ToneMap {
    readonly width: number;
    readonly height: number;
    readonly data: Uint8Array;
}
export declare const EDGE_INNER = 1;
export declare const EDGE_OUTLINE = 2;
export type Rgb = readonly [number, number, number];
/** The three channels 0..255 of a `#rrggbb` colour. */
export declare const channels: (hex: string) => Rgb;
export declare const toneMap: (pixels: PixelGrid) => ToneMap;
