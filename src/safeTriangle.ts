export interface Point {
  x: number;
  y: number;
}

/** Twice the signed area of the triangle a-b-p: the sign says on which side of the line a-b the point lies. */
const side = (a: Point, b: Point, p: Point): number => (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);

/** Whether `p` lies in the triangle from where the pointer was (`apex`) to the near edge of a submenu. */
export function inSafeTriangle(p: Point, apex: Point, nearTop: Point, nearBottom: Point): boolean {
  const signs = [side(apex, nearTop, p), side(nearTop, nearBottom, p), side(nearBottom, apex, p)];
  return signs.every((value) => value >= 0) || signs.every((value) => value <= 0);
}
