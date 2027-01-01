export type Point = readonly [number, number, number];

export type Mesh = {
  points: readonly Point[];
  /** Corners per face, counter-clockwise seen from outside. */
  faces: readonly (readonly number[])[];
  /** Texture coordinates from 0 to 1, origin at the top left of the picture. */
  uvs?: readonly (readonly [number, number])[];
  /** Per face: indices into `uvs`, one per corner. */
  faceUvs?: readonly (readonly number[] | undefined)[];
  /** Per face: picture to stretch over it. */
  faceTextures?: readonly (string | undefined)[];
  /** Per face: CSS colour instead of the colour of the element. */
  faceColours?: readonly (string | undefined)[];
  /** Animations that `pose` can play, durations in seconds. */
  animations?: readonly { name: string; duration: number }[];
  /** The points at a time of one of the `animations`; the faces stay the same. */
  pose?: (animation: number, time: number) => readonly Point[];
};

/** Reads `v`, `vt` and `f` lines of a Wavefront OBJ file. Negative indices count from the end, as the format allows. */
export function parseObj(source: string): Mesh {
  const points: [number, number, number][] = [];
  const uvs: [number, number][] = [];
  const faces: number[][] = [];
  const faceUvs: (number[] | undefined)[] = [];
  const resolve = (text: string, length: number): number => {
    const index = parseInt(text, 10);
    return index < 0 ? length + index : index - 1;
  };
  for (const line of source.split("\n")) {
    const [kind, ...parts] = line.trim().split(/\s+/);
    if (kind === "v") points.push([Number(parts[0]), Number(parts[1]), Number(parts[2])]);
    // OBJ counts v from the bottom, pictures from the top
    if (kind === "vt") uvs.push([Number(parts[0]), 1 - Number(parts[1])]);
    if (kind === "f") {
      const face = parts.map((part) => resolve(part, points.length));
      if (face.length < 3 || !face.every((index) => points[index])) continue;
      const corners = parts.map((part) => resolve(part.split("/")[1] ?? "", uvs.length));
      faces.push(face);
      faceUvs.push(corners.every((index) => uvs[index]) ? corners : undefined);
    }
  }
  return { points, faces, uvs, faceUvs };
}
