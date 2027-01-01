import { readAccessor } from "./document.js";
/** Column-major 4×4 product, as glTF stores matrices. */
export const multiply = (a, b) => Array.from({ length: 16 }, (_, at) => [0, 1, 2, 3].reduce((sum, k) => sum + a[k * 4 + (at % 4)] * b[Math.floor(at / 4) * 4 + k], 0));
export const IDENTITY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const local = ({ matrix, translation = [0, 0, 0], rotation = [0, 0, 0, 1], scale = [1, 1, 1] }) => {
    if (matrix)
        return matrix;
    const [x, y, z, w] = rotation;
    const [sx, sy, sz] = scale;
    return [
        (1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0,
        2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0,
        2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0,
        translation[0], translation[1], translation[2], 1,
    ];
};
/** World matrix of every node of the scene; nodes outside it stay undefined. */
export const worldMatrices = (nodes, roots) => {
    const world = [];
    const visit = (index, parent) => {
        const node = nodes[index];
        world[index] = multiply(parent, local(node));
        for (const child of node.children ?? [])
            visit(child, world[index]);
    };
    for (const root of roots)
        visit(root, IDENTITY);
    return world;
};
const normalise = (values) => {
    const length = Math.hypot(...values) || 1;
    return values.map((value) => value / length);
};
/** Shortest way between two rotations. */
const slerp = (from, to, at) => {
    let dot = from.reduce((sum, value, part) => sum + value * to[part], 0);
    const sign = dot < 0 ? -1 : 1;
    dot *= sign;
    // Nearly the same rotation: a straight line is exact enough and avoids dividing by zero
    if (dot > 0.9995)
        return normalise(from.map((value, part) => value + (sign * to[part] - value) * at));
    const angle = Math.acos(dot);
    const [a, b] = [Math.sin((1 - at) * angle) / Math.sin(angle), (sign * Math.sin(at * angle)) / Math.sin(angle)];
    return from.map((value, part) => a * value + b * to[part]);
};
const sample = ({ path, times, values, mode }, time) => {
    const cubic = mode === "CUBICSPLINE";
    // A cubic key holds the tangent in, the value and the tangent out
    const key = (at) => values[cubic ? at * 3 + 1 : at];
    let next = times.findIndex((value) => value > time);
    if (next === 0)
        return key(0);
    if (next < 0)
        return key(times.length - 1);
    const previous = next - 1;
    const span = times[next] - times[previous];
    const at = (time - times[previous]) / span;
    if (mode === "STEP")
        return key(previous);
    if (cubic) {
        const [t2, t3] = [at * at, at * at * at];
        const result = key(previous).map((value, part) => (2 * t3 - 3 * t2 + 1) * value +
            span * (t3 - 2 * t2 + at) * values[previous * 3 + 2][part] +
            (3 * t2 - 2 * t3) * key(next)[part] +
            span * (t3 - t2) * values[next * 3][part]);
        return path === "rotation" ? normalise(result) : result;
    }
    if (path === "rotation")
        return slerp(key(previous), key(next), at);
    return key(previous).map((value, part) => value + (key(next)[part] - value) * at);
};
/** Reads the keys of an animation once; `apply` returns the nodes as they are at a time. */
export const readClip = (document, { name, channels, samplers }, index) => {
    const tracks = channels.flatMap(({ sampler, target: { node, path } }) => {
        // Channels of extensions point elsewhere than at a node
        if (node === undefined)
            return [];
        const { input, output, interpolation = "LINEAR" } = samplers[sampler];
        const times = readAccessor(document, input).map(([value]) => value);
        let values = readAccessor(document, output);
        // Morph weights come as one long list of numbers, several per key
        if (path === "weights") {
            const keys = times.length * (interpolation === "CUBICSPLINE" ? 3 : 1);
            const width = values.length / keys;
            values = Array.from({ length: keys }, (_, at) => values.slice(at * width, (at + 1) * width).map(([value]) => value));
        }
        return [{ node, path, times, values, mode: interpolation }];
    });
    return {
        name: name || `${index + 1}`,
        duration: Math.max(0, ...tracks.map(({ times }) => times.at(-1) ?? 0)),
        apply: (nodes, time) => {
            const posed = nodes.map((node) => ({ ...node }));
            for (const track of tracks)
                Object.assign(posed[track.node], { [track.path]: sample(track, time) });
            return posed;
        },
    };
};
