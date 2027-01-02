/** Draws two pictures as rounded tiles that flow into one shape. All lengths are shares of the width. */
export type Melt = {
    /** 0 apart, 1 merged. */
    draw(at: number): void;
    destroy(): void;
};
/** Height of the box per width, and the tile's size, centre while apart and way towards the middle. */
export declare const MELT: {
    readonly ratio: 0.44;
    readonly tile: 0.38;
    readonly apart: 0.25;
    readonly travel: 0.13;
    readonly radius: 0.05;
};
/** Null without WebGL2. */
export declare function createMelt(canvas: HTMLCanvasElement, first: HTMLImageElement, second: HTMLImageElement): Melt | null;
