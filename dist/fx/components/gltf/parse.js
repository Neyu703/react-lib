import { decompress, isCompressed } from "./decompress.js";
import { bytesOf, COMPONENTS, readAccessor, unpack, UnsupportedModelError } from "./document.js";
import { multiply, readClip, worldMatrices } from "./pose.js";
/** Required extensions that are read here; materials and lights only change looks the viewer does not draw anyway. */
const KNOWN = /^(KHR_materials_\w+|KHR_lights_punctual|KHR_mesh_quantization|KHR_texture_transform|EXT_texture_webp|EXT_meshopt_compression|KHR_meshopt_compression|KHR_draco_mesh_compression)$/;
const toDataUri = (bytes, mime) => `data:${mime};base64,${btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""))}`;
const checked = (data) => {
    const document = unpack(data);
    const unknown = (document.json.extensionsRequired ?? []).filter((name) => !KNOWN.test(name));
    if (unknown.length > 0)
        throw new UnsupportedModelError(`glTF: ${unknown.join(", ")} is not supported`);
    return document;
};
const transform = (matrix, [x = 0, y = 0, z = 0]) => [
    matrix[0] * x + matrix[4] * y + matrix[8] * z + matrix[12],
    matrix[1] * x + matrix[5] * y + matrix[9] * z + matrix[13],
    matrix[2] * x + matrix[6] * y + matrix[10] * z + matrix[14],
];
const build = (document) => {
    const { json } = document;
    const nodes = json.nodes ?? [];
    const roots = json.scenes?.[json.scene ?? 0]?.nodes ?? [];
    const quantised = json.extensionsUsed?.includes("KHR_mesh_quantization") ?? false;
    const uvsOf = (index, info) => {
        const accessor = json.accessors[index];
        // Whole numbers are fractions of the picture, unless a quantised file scales them back by a transform
        const one = accessor.normalized || quantised ? 1 : COMPONENTS[accessor.componentType].one;
        const move = info?.extensions?.KHR_texture_transform;
        const [offsetU, offsetV] = move?.offset ?? [0, 0];
        const [scaleU, scaleV] = move?.scale ?? [1, 1];
        const [sin, cos] = [Math.sin(move?.rotation ?? 0), Math.cos(move?.rotation ?? 0)];
        return readAccessor(document, index).map(([u = 0, v = 0]) => {
            const [x, y] = [(u / one) * scaleU, (v / one) * scaleV];
            return [cos * x + sin * y + offsetU, cos * y - sin * x + offsetV];
        });
    };
    const picture = (texture) => {
        const { source, extensions } = json.textures[texture];
        const at = extensions?.EXT_texture_webp?.source ?? source;
        // A texture of an extension without a fallback picture leaves the base colour
        if (at === undefined)
            return undefined;
        const image = json.images[at];
        if (image.uri)
            return image.uri;
        return toDataUri(bytesOf(document, image.bufferView), image.mimeType ?? "image/png");
    };
    const parts = [];
    const uvs = [];
    const faces = [];
    const faceUvs = [];
    const faceTextures = [];
    const faceColours = [];
    const pictures = new Map();
    let count = 0;
    const visit = (index) => {
        const node = nodes[index];
        const mesh = node.mesh === undefined ? undefined : json.meshes[node.mesh];
        for (const primitive of mesh?.primitives ?? []) {
            // 4 is a triangle list; lines, points and strips have no faces to shade
            if ((primitive.mode ?? 4) !== 4)
                continue;
            const { attributes } = primitive;
            const positions = readAccessor(document, attributes.POSITION);
            const first = count;
            count += positions.length;
            const skinned = node.skin !== undefined && attributes.JOINTS_0 !== undefined && attributes.WEIGHTS_0 !== undefined;
            parts.push({
                node: index,
                positions,
                targets: (primitive.targets ?? []).map(({ POSITION }) => (POSITION === undefined ? undefined : readAccessor(document, POSITION))),
                weights: node.weights ?? mesh.weights ?? [],
                ...(skinned && {
                    skin: node.skin,
                    joints: readAccessor(document, attributes.JOINTS_0),
                    influence: readAccessor(document, attributes.WEIGHTS_0),
                }),
            });
            const material = primitive.material === undefined ? undefined : json.materials[primitive.material].pbrMetallicRoughness;
            const info = material?.baseColorTexture;
            const set = info?.extensions?.KHR_texture_transform?.texCoord ?? info?.texCoord ?? 0;
            const uv = attributes[`TEXCOORD_${set}`];
            const firstUv = uvs.length;
            if (uv !== undefined)
                for (const pair of uvsOf(uv, info))
                    uvs.push(pair);
            const factor = material?.baseColorFactor;
            // A textured material without a factor is white, not the element's colour, which would show at the seams
            const tint = factor ?? (info ? [1, 1, 1] : undefined);
            const colour = tint && `rgb(${tint.slice(0, 3).map((part) => Math.round(255 * part ** (1 / 2.2))).join(", ")})`;
            const texture = info?.index;
            if (texture !== undefined && !pictures.has(texture))
                pictures.set(texture, picture(texture));
            const order = primitive.indices === undefined
                ? positions.map((_, at) => at)
                : readAccessor(document, primitive.indices).map(([value = 0]) => value);
            for (let at = 0; at + 2 < order.length; at += 3) {
                const corners = order.slice(at, at + 3);
                faces.push(corners.map((corner) => first + corner));
                faceUvs.push(uv === undefined ? undefined : corners.map((corner) => firstUv + corner));
                faceTextures.push(texture === undefined ? undefined : pictures.get(texture));
                faceColours.push(colour);
            }
        }
        for (const child of node.children ?? [])
            visit(child);
    };
    for (const root of roots)
        visit(root);
    const skins = (json.skins ?? []).map(({ joints, inverseBindMatrices }) => ({
        joints,
        inverse: inverseBindMatrices === undefined ? undefined : readAccessor(document, inverseBindMatrices),
    }));
    const pointsOf = (posed) => {
        const world = worldMatrices(posed, roots);
        const bones = skins.map(({ joints, inverse }) => joints.map((joint, at) => (inverse ? multiply(world[joint], inverse[at]) : world[joint])));
        const points = [];
        for (const { node, skin, positions, targets, weights, joints, influence } of parts) {
            const shape = posed[node].weights ?? weights;
            positions.forEach((position, at) => {
                const morphed = targets.reduce((sum, target, item) => (target ? sum.map((value, axis) => value + target[at][axis] * (shape[item] ?? 0)) : sum), position);
                if (skin === undefined) {
                    points.push(transform(world[node], morphed));
                    return;
                }
                // A skinned point follows its bones only; the transform of its own node does not count
                const total = influence[at].reduce((sum, value) => sum + value, 0) || 1;
                const result = [0, 0, 0];
                influence[at].forEach((weight, item) => {
                    if (!weight)
                        return;
                    const moved = transform(bones[skin][joints[at][item]], morphed);
                    for (let axis = 0; axis < 3; axis++)
                        result[axis] += (moved[axis] * weight) / total;
                });
                points.push(result);
            });
        }
        return points;
    };
    const clips = (json.animations ?? []).map((animation, at) => readClip(document, animation, at));
    return {
        points: pointsOf(nodes),
        faces,
        uvs,
        faceUvs,
        faceTextures,
        faceColours,
        ...(clips.length > 0 && {
            animations: clips.map(({ name, duration }) => ({ name, duration })),
            pose: (animation, time) => pointsOf(clips[animation].apply(nodes, time)),
        }),
    };
};
/**
 * Reads the triangles of a glTF 2.0 file (GLB, or JSON with embedded data) with node transforms, base colours, base
 * colour textures, skins, morph targets and animations. External files are not read, compressed ones need `loadGltf`.
 */
export function parseGltf(data) {
    const document = checked(data);
    if (isCompressed(document))
        throw new UnsupportedModelError("glTF: this file is compressed, read it with loadGltf");
    return build(document);
}
export const needsDecoder = (data) => isCompressed(checked(data));
/** Like `parseGltf`, but also reads meshopt and Draco compressed files with the decoders given. */
export async function loadGltf(data, decoders = {}) {
    const document = checked(data);
    await decompress(document, decoders);
    return build(document);
}
