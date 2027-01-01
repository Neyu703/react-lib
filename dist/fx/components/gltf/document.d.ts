/** The parts of a glTF 2.0 file that the viewer reads, and access to its binary data. */
export type Meshopt = {
    buffer: number;
    byteOffset?: number;
    byteLength: number;
    byteStride: number;
    count: number;
    mode: string;
    filter?: string;
};
export type BufferView = {
    buffer: number;
    byteOffset?: number;
    byteLength?: number;
    byteStride?: number;
    extensions?: {
        EXT_meshopt_compression?: Meshopt;
        KHR_meshopt_compression?: Meshopt;
    };
};
export type Accessor = {
    bufferView?: number;
    byteOffset?: number;
    componentType: number;
    normalized?: boolean;
    count: number;
    type: "SCALAR" | "VEC2" | "VEC3" | "VEC4" | "MAT4";
    sparse?: {
        count: number;
        indices: {
            bufferView: number;
            byteOffset?: number;
            componentType: number;
        };
        values: {
            bufferView: number;
            byteOffset?: number;
        };
    };
};
export type Node = {
    mesh?: number;
    skin?: number;
    weights?: number[];
    children?: number[];
    matrix?: number[];
    translation?: number[];
    rotation?: number[];
    scale?: number[];
};
export type Primitive = {
    attributes: Record<string, number>;
    indices?: number;
    material?: number;
    mode?: number;
    targets?: {
        POSITION?: number;
    }[];
    extensions?: {
        KHR_draco_mesh_compression?: {
            bufferView: number;
            attributes: Record<string, number>;
        };
    };
};
export type TextureInfo = {
    index: number;
    texCoord?: number;
    extensions?: {
        KHR_texture_transform?: {
            offset?: number[];
            rotation?: number;
            scale?: number[];
            texCoord?: number;
        };
    };
};
export type Animation = {
    name?: string;
    channels: {
        sampler: number;
        target: {
            node?: number;
            path: string;
        };
    }[];
    samplers: {
        input: number;
        output: number;
        interpolation?: string;
    }[];
};
export type Gltf = {
    extensionsUsed?: string[];
    extensionsRequired?: string[];
    scene?: number;
    scenes?: {
        nodes?: number[];
    }[];
    nodes?: Node[];
    meshes?: {
        weights?: number[];
        primitives: Primitive[];
    }[];
    skins?: {
        joints: number[];
        inverseBindMatrices?: number;
    }[];
    animations?: Animation[];
    accessors?: Accessor[];
    bufferViews?: BufferView[];
    buffers?: {
        uri?: string;
        byteLength?: number;
    }[];
    materials?: {
        pbrMetallicRoughness?: {
            baseColorFactor?: number[];
            baseColorTexture?: TextureInfo;
        };
    }[];
    textures?: {
        source?: number;
        extensions?: {
            EXT_texture_webp?: {
                source: number;
            };
        };
    }[];
    images?: {
        uri?: string;
        bufferView?: number;
        mimeType?: string;
    }[];
};
export type Document = {
    json: Gltf;
    buffers: Uint8Array[];
};
/** A file that is fine but uses something the viewer cannot show. */
export declare class UnsupportedModelError extends Error {
    name: string;
}
/** The JSON part and the buffers of a GLB file, or of plain glTF JSON. */
export declare const unpack: (data: ArrayBuffer | string) => Document;
type Component = {
    size: number;
    get: (view: DataView, at: number) => number;
    one: number;
};
export declare const COMPONENTS: Record<number, Component>;
export declare const WIDTH: {
    SCALAR: number;
    VEC2: number;
    VEC3: number;
    VEC4: number;
    MAT4: number;
};
export declare const bytesOf: ({ json, buffers }: Document, index: number) => Uint8Array;
/** The elements of an accessor, normalised whole numbers as fractions. */
export declare const readAccessor: (document: Document, index: number) => number[][];
export {};
