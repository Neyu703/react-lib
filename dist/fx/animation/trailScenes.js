const TAU = Math.PI * 2;
/** Share of the way to a target covered in `delta` seconds, the same at any frame rate. */
const ease = (rate, delta) => 1 - Math.exp(-rate * delta);
/** A spring that may overshoot a little: the follower of most scenes. */
function spring(stiffness, damping) {
    let vx = 0;
    let vy = 0;
    return (at, goal, delta) => {
        vx += ((goal.x - at.x) * stiffness - vx * damping) * delta;
        vy += ((goal.y - at.y) * stiffness - vy * damping) * delta;
        at.x += vx * delta;
        at.y += vy * delta;
    };
}
/** Fades in while the pointer is there and out after it left, so nothing pops. */
function presence() {
    let value = 0;
    return ({ pointer, delta }) => (value += ((pointer.inside ? 1 : 0) - value) * ease(8, delta));
}
function dot(context, x, y, radius) {
    context.beginPath();
    context.arc(x, y, Math.max(0, radius), 0, TAU);
    context.fill();
}
function halo(context, color, x, y, radius) {
    const paint = context.createRadialGradient(x, y, 0, x, y, radius);
    paint.addColorStop(0, color);
    paint.addColorStop(1, "transparent");
    context.fillStyle = paint;
    dot(context, x, y, radius);
}
/** Moves and ages the particles and drops the dead ones. */
function age(particles, delta, drag) {
    for (let at = particles.length - 1; at >= 0; at--) {
        const p = particles[at];
        p.life -= delta;
        p.vx *= 1 - ease(drag, delta);
        p.vy *= 1 - ease(drag, delta);
        p.x += p.vx * delta;
        p.y += p.vy * delta;
        if (p.life <= 0)
            particles.splice(at, 1);
    }
}
const blob = () => {
    const parts = [
        { x: 0, y: 0, radius: 22, move: spring(420, 30) },
        { x: 0, y: 0, radius: 14, move: spring(200, 22) },
        { x: 0, y: 0, radius: 9, move: spring(110, 17) },
    ];
    const shown = presence();
    return (frame) => {
        const { context, width, height, delta, pointer, color } = frame;
        const alpha = shown(frame);
        context.clearRect(0, 0, width, height);
        context.fillStyle = color;
        let goal = pointer;
        for (const part of parts) {
            part.move(part, goal, delta);
            context.globalAlpha = alpha * 0.55;
            dot(context, part.x, part.y, part.radius * alpha);
            goal = part;
        }
        context.globalAlpha = 1;
    };
};
const glow = () => {
    const at = { x: 0, y: 0 };
    const move = spring(160, 24);
    const shown = presence();
    return (frame) => {
        const { context, width, height, delta, time, pointer, color } = frame;
        const alpha = shown(frame);
        context.clearRect(0, 0, width, height);
        move(at, pointer, delta);
        context.globalAlpha = alpha * 0.5;
        halo(context, color, at.x, at.y, 90 + Math.sin(time * 2) * 8);
        context.globalAlpha = alpha;
        halo(context, color, at.x, at.y, 14);
        context.globalAlpha = 1;
    };
};
/** Smoke that stays behind, rises and widens. */
const ghost = () => {
    const puffs = [];
    return ({ context, width, height, delta, time, pointer, color }) => {
        context.clearRect(0, 0, width, height);
        if (pointer.inside && puffs.length < 90) {
            puffs.push({ x: pointer.x, y: pointer.y, vx: Math.sin(time * 9) * 18, vy: -22, life: 1.1, size: 12 });
        }
        age(puffs, delta, 1);
        for (const puff of puffs) {
            context.globalAlpha = (puff.life / 1.1) ** 2 * 0.22;
            halo(context, color, puff.x, puff.y, puff.size + (1.1 - puff.life) * 30);
        }
        context.globalAlpha = 1;
    };
};
/** A school of small lights that circle the pointer, or wander when it is gone. */
const swarm = () => {
    const bees = Array.from({ length: 36 }, (_, at) => ({
        x: 0,
        y: 0,
        orbit: 12 + ((at * 37) % 46),
        speed: 1.4 + ((at * 13) % 17) / 8,
        phase: at * 2.4,
        move: spring(40 + ((at * 29) % 70), 9),
    }));
    return ({ context, width, height, delta, time, pointer, color }) => {
        context.clearRect(0, 0, width, height);
        context.fillStyle = color;
        const home = pointer.inside
            ? pointer
            : { x: width / 2 + Math.sin(time * 0.6) * width * 0.25, y: height / 2 + Math.cos(time * 0.9) * height * 0.2 };
        for (const bee of bees) {
            const angle = time * bee.speed + bee.phase;
            const beforeX = bee.x;
            const beforeY = bee.y;
            bee.move(bee, { x: home.x + Math.cos(angle) * bee.orbit, y: home.y + Math.sin(angle * 1.3) * bee.orbit }, delta);
            context.strokeStyle = color;
            context.globalAlpha = 0.35;
            context.lineWidth = 2;
            context.beginPath();
            context.moveTo(beforeX - (bee.x - beforeX), beforeY - (bee.y - beforeY));
            context.lineTo(bee.x, bee.y);
            context.stroke();
            context.globalAlpha = 0.9;
            dot(context, bee.x, bee.y, 2);
        }
        context.globalAlpha = 1;
    };
};
/** Ink that splashes on a press and drips off a moving pointer, in shifting hues. */
const splash = () => {
    const drops = [];
    let seen = 0;
    let last;
    return ({ context, width, height, delta, time, pointer }) => {
        context.clearRect(0, 0, width, height);
        const throwInk = (count, force, size, vx, vy) => {
            for (let at = 0; at < count && drops.length < 220; at++) {
                const angle = Math.random() * TAU;
                const speed = Math.random() * force;
                drops.push({
                    x: pointer.x,
                    y: pointer.y,
                    vx: Math.cos(angle) * speed + vx,
                    vy: Math.sin(angle) * speed + vy,
                    life: 1,
                    size: size * (0.4 + Math.random()),
                    hue: (time * 60 + at * 4) % 360,
                });
            }
        };
        if (pointer.presses !== seen) {
            seen = pointer.presses;
            throwInk(36, 380, 12, 0, 0);
        }
        if (pointer.inside && last) {
            const vx = (pointer.x - last.x) * 12;
            const vy = (pointer.y - last.y) * 12;
            if (Math.hypot(vx, vy) > 30)
                throwInk(3, 60, 9, vx, vy);
        }
        last = pointer.inside ? { x: pointer.x, y: pointer.y } : undefined;
        age(drops, delta, 4);
        for (const drop of drops) {
            context.globalAlpha = drop.life * 0.8;
            context.fillStyle = `hsl(${drop.hue} 90% 60%)`;
            dot(context, drop.x, drop.y, drop.size * (0.3 + drop.life * 0.7));
        }
        context.globalAlpha = 1;
    };
};
const ribbons = () => {
    const bands = [
        { width: 16, alpha: 0.75, move: spring(300, 22), at: { x: 0, y: 0 }, trail: [] },
        { width: 10, alpha: 0.5, move: spring(170, 16), at: { x: 0, y: 0 }, trail: [] },
        { width: 6, alpha: 0.35, move: spring(90, 11), at: { x: 0, y: 0 }, trail: [] },
    ];
    let started = false;
    const shown = presence();
    return (frame) => {
        const { context, width, height, delta, pointer, color } = frame;
        const alpha = shown(frame);
        context.clearRect(0, 0, width, height);
        if (!started && pointer.inside) {
            started = true;
            for (const band of bands)
                Object.assign(band.at, { x: pointer.x, y: pointer.y });
        }
        if (!started)
            return;
        context.strokeStyle = color;
        context.lineCap = "round";
        for (const band of bands) {
            band.move(band.at, pointer, delta);
            band.trail.unshift({ x: band.at.x, y: band.at.y });
            band.trail.length = Math.min(band.trail.length, 24);
            for (let at = 1; at < band.trail.length; at++) {
                const share = 1 - at / band.trail.length;
                context.globalAlpha = band.alpha * share * alpha;
                context.lineWidth = band.width * share;
                context.beginPath();
                context.moveTo(band.trail[at - 1].x, band.trail[at - 1].y);
                context.lineTo(band.trail[at].x, band.trail[at].y);
                context.stroke();
            }
        }
        context.globalAlpha = 1;
    };
};
const CELL = 18;
const pixels = () => {
    const lit = new Map();
    let last;
    return ({ context, width, height, delta, pointer, color }) => {
        context.clearRect(0, 0, width, height);
        context.fillStyle = color;
        if (pointer.inside) {
            // fill the gap a fast pointer leaves between two frames
            const from = last ?? pointer;
            const steps = Math.max(1, Math.ceil(Math.hypot(pointer.x - from.x, pointer.y - from.y) / CELL));
            for (let at = 1; at <= steps; at++) {
                const x = Math.floor((from.x + ((pointer.x - from.x) * at) / steps) / CELL);
                const y = Math.floor((from.y + ((pointer.y - from.y) * at) / steps) / CELL);
                lit.set(`${x}:${y}`, { x, y, life: 0.7 });
            }
        }
        last = pointer.inside ? { x: pointer.x, y: pointer.y } : undefined;
        for (const [key, cell] of lit) {
            cell.life -= delta;
            if (cell.life <= 0) {
                lit.delete(key);
                continue;
            }
            const share = cell.life / 0.7;
            const inset = ((1 - share) * CELL) / 2;
            context.globalAlpha = share;
            context.fillRect(cell.x * CELL + inset + 1, cell.y * CELL + inset + 1, CELL - 2 - inset * 2, CELL - 2 - inset * 2);
        }
        context.globalAlpha = 1;
    };
};
/** Balls that melt into each other: a field summed on a coarse grid and scaled up, which smooths it. */
const metaballs = () => {
    const STEP = 4;
    const follower = { x: 0, y: 0 };
    const move = spring(120, 18);
    const coarse = document.createElement("canvas");
    const small = coarse.getContext("2d");
    return ({ context, width, height, delta, time, pointer, color }) => {
        context.clearRect(0, 0, width, height);
        const size = Math.min(width, height);
        move(follower, pointer.inside ? pointer : { x: width / 2, y: height / 2 }, delta);
        const columns = Math.ceil(width / STEP);
        const rows = Math.ceil(height / STEP);
        if (!small || !columns || !rows)
            return;
        const balls = [0, 1, 2, 3].map((at) => ({
            x: width / 2 + Math.sin(time * (0.7 + at * 0.23) + at * 2) * width * 0.28,
            y: height / 2 + Math.cos(time * (0.9 + at * 0.17) + at) * height * 0.28,
            radius: size * (0.08 + at * 0.012),
        }));
        balls.push({ ...follower, radius: size * 0.14 });
        coarse.width = columns;
        coarse.height = rows;
        const image = small.createImageData(columns, rows);
        for (let row = 0; row < rows; row++) {
            for (let column = 0; column < columns; column++) {
                let field = 0;
                for (const ball of balls) {
                    field += ball.radius ** 2 / ((column * STEP - ball.x) ** 2 + (row * STEP - ball.y) ** 2 + 1);
                }
                // only the opacity matters, the colour is poured in afterwards
                image.data[(row * columns + column) * 4 + 3] = (field - 0.9) * 1600;
            }
        }
        small.putImageData(image, 0, 0);
        context.drawImage(coarse, 0, 0, columns * STEP, rows * STEP);
        context.globalCompositeOperation = "source-in";
        context.fillStyle = color;
        context.fillRect(0, 0, width, height);
        context.globalCompositeOperation = "source-over";
    };
};
/** A grid whose cells light up under the pointer and ripple on a press. */
const grid = () => {
    const SIZE = 36;
    const heat = new Map();
    const rings = [];
    let seen = 0;
    return ({ context, width, height, delta, pointer, color }) => {
        context.clearRect(0, 0, width, height);
        if (pointer.presses !== seen) {
            seen = pointer.presses;
            rings.push({ x: pointer.x, y: pointer.y, age: 0 });
        }
        for (const ring of rings)
            ring.age += delta;
        while (rings.length && rings[0].age > 1.4)
            rings.shift();
        context.strokeStyle = color;
        context.fillStyle = color;
        context.lineWidth = 1;
        for (let row = 0; row * SIZE < height; row++) {
            for (let column = 0; column * SIZE < width; column++) {
                const x = column * SIZE;
                const y = row * SIZE;
                const key = `${column}:${row}`;
                const under = pointer.inside && pointer.x >= x && pointer.x < x + SIZE && pointer.y >= y && pointer.y < y + SIZE;
                const value = under ? 1 : Math.max(0, (heat.get(key) ?? 0) - delta * 1.8);
                heat.set(key, value);
                let wave = 0;
                for (const ring of rings) {
                    const off = Math.abs(Math.hypot(x + SIZE / 2 - ring.x, y + SIZE / 2 - ring.y) - ring.age * 320);
                    wave = Math.max(wave, Math.max(0, 1 - off / SIZE) * (1 - ring.age / 1.4));
                }
                context.globalAlpha = 0.14;
                context.strokeRect(x + 0.5, y + 0.5, SIZE, SIZE);
                const fill = Math.max(value, wave);
                if (fill <= 0)
                    continue;
                context.globalAlpha = fill * 0.5;
                context.fillRect(x + 1, y + 1, SIZE - 1, SIZE - 1);
            }
        }
        context.globalAlpha = 1;
    };
};
export const TRAIL_SCENES = {
    blob,
    glow,
    ghost,
    swarm,
    splash,
    ribbons,
    pixels,
    metaballs,
    grid,
};
