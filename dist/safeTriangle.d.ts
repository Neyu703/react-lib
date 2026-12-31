export interface Point {
    x: number;
    y: number;
}
/** Whether `p` lies in the triangle from where the pointer was (`apex`) to the near edge of a submenu. */
export declare function inSafeTriangle(p: Point, apex: Point, nearTop: Point, nearBottom: Point): boolean;
