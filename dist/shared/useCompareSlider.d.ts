/** How far the ends of the line may lag behind the handle, in percent of the width. */
export declare const COMPARE_BEND = 12;
/** The value a key leads to on a compare slider, or null for keys that are not its own. */
export declare function compareKey(value: number, key: string): number | null;
/** Where the line stands at `share` (0 top to 1 bottom): the ends at `tail`, the middle at `position`. */
export declare const curveAt: (position: number, tail: number, share: number) => number;
/**
 * Where the ends of the line stand: they follow `position` on a spring. `isStill` true means they are there at once.
 */
export declare function useTrail(position: number, isStill: () => boolean): number;
