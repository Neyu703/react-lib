/** Reads `v`, `vt` and `f` lines of a Wavefront OBJ file. Negative indices count from the end, as the format allows. */
export function parseObj(source) {
    const points = [];
    const uvs = [];
    const faces = [];
    const faceUvs = [];
    const resolve = (text, length) => {
        const index = parseInt(text, 10);
        return index < 0 ? length + index : index - 1;
    };
    for (const line of source.split("\n")) {
        const [kind, ...parts] = line.trim().split(/\s+/);
        if (kind === "v")
            points.push([Number(parts[0]), Number(parts[1]), Number(parts[2])]);
        // OBJ counts v from the bottom, pictures from the top
        if (kind === "vt")
            uvs.push([Number(parts[0]), 1 - Number(parts[1])]);
        if (kind === "f") {
            const face = parts.map((part) => resolve(part, points.length));
            if (face.length < 3 || !face.every((index) => points[index]))
                continue;
            const corners = parts.map((part) => resolve(part.split("/")[1] ?? "", uvs.length));
            faces.push(face);
            faceUvs.push(corners.every((index) => uvs[index]) ? corners : undefined);
        }
    }
    return { points, faces, uvs, faceUvs };
}
