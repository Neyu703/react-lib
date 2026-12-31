export type Ball = {
    x: number;
    y: number;
    vx: number;
    vy: number;
    r: number;
};
export type Pit = {
    width: number;
    height: number;
    /** Downwards pull in pixels per second squared. */
    gravity: number;
    /** A ball that cannot be moved, such as the pointer. */
    pusher?: {
        x: number;
        y: number;
        r: number;
    } | undefined;
};
/** Moves all balls by `delta` seconds and resolves every overlap, by weight (area). */
export declare function stepBalls(balls: Ball[], pit: Pit, delta: number): void;
