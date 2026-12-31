export type Ball = { x: number; y: number; vx: number; vy: number; r: number };

export type Pit = {
  width: number;
  height: number;
  /** Downwards pull in pixels per second squared. */
  gravity: number;
  /** A ball that cannot be moved, such as the pointer. */
  pusher?: { x: number; y: number; r: number } | undefined;
};

/** Share of the speed a ball keeps after hitting a wall or another ball. */
const BOUNCE = 0.86;

/** Moves all balls by `delta` seconds and resolves every overlap, by weight (area). */
export function stepBalls(balls: Ball[], pit: Pit, delta: number): void {
  for (const ball of balls) {
    ball.vy += pit.gravity * delta;
    ball.x += ball.vx * delta;
    ball.y += ball.vy * delta;
  }
  for (let i = 0; i < balls.length; i++) {
    const a = balls[i] as Ball;
    for (let j = i + 1; j < balls.length; j++) collide(a, balls[j] as Ball);
    if (pit.pusher) shove(a, pit.pusher);
    // walls last, so no ball ends a step outside the box
    if (a.x < a.r) [a.x, a.vx] = [a.r, Math.abs(a.vx) * BOUNCE];
    if (a.x > pit.width - a.r) [a.x, a.vx] = [pit.width - a.r, -Math.abs(a.vx) * BOUNCE];
    if (a.y < a.r) [a.y, a.vy] = [a.r, Math.abs(a.vy) * BOUNCE];
    if (a.y > pit.height - a.r) [a.y, a.vy] = [pit.height - a.r, -Math.abs(a.vy) * BOUNCE];
  }
}

function collide(a: Ball, b: Ball): void {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const distance = Math.hypot(dx, dy);
  const overlap = a.r + b.r - distance;
  if (overlap <= 0) return;
  // two balls on the very same spot part sideways
  const nx = distance ? dx / distance : 1;
  const ny = distance ? dy / distance : 0;
  const massA = a.r * a.r;
  const massB = b.r * b.r;
  const shareA = massB / (massA + massB);
  const shareB = 1 - shareA;
  a.x -= nx * overlap * shareA;
  a.y -= ny * overlap * shareA;
  b.x += nx * overlap * shareB;
  b.y += ny * overlap * shareB;
  const closing = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (closing >= 0) return;
  const impulse = -(1 + BOUNCE) * closing;
  a.vx -= impulse * shareA * nx;
  a.vy -= impulse * shareA * ny;
  b.vx += impulse * shareB * nx;
  b.vy += impulse * shareB * ny;
}

function shove(ball: Ball, pusher: { x: number; y: number; r: number }): void {
  const dx = ball.x - pusher.x;
  const dy = ball.y - pusher.y;
  const distance = Math.hypot(dx, dy) || 1;
  const overlap = ball.r + pusher.r - distance;
  if (overlap <= 0) return;
  ball.x += (dx / distance) * overlap;
  ball.y += (dy / distance) * overlap;
  ball.vx += (dx / distance) * overlap * 12;
  ball.vy += (dy / distance) * overlap * 12;
}
