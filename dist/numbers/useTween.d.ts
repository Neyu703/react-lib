/**
 * Follows `target` smoothly and returns the value to draw. A new target takes over from wherever the last run stands.
 * `stretch` multiplies the length set by `--motion`; with the animations switched off the value jumps.
 */
export declare function useTween(target: number, stretch?: number): number;
