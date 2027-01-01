import { useEffect, useMemo, useRef, useState } from "react";
import { loadGltf, needsDecoder, parseGltf } from "./gltf/parse.js";
import { parseObj } from "./mesh.js";
const isGltf = (model) => model instanceof ArrayBuffer || (typeof model === "string" && model.trimStart().startsWith("{"));
/** The mesh, or undefined when it first has to be decompressed. */
const readNow = (model) => {
    if (isGltf(model))
        return needsDecoder(model) ? undefined : parseGltf(model);
    return typeof model === "string" ? parseObj(model) : model;
};
const asError = (error) => (error instanceof Error ? error : new Error(String(error)));
/** Reads a model: plain files at once, compressed ones after their decoder arrived. */
export function useModel(model, decoders) {
    const [attempt, setAttempt] = useState(0);
    const [loaded, setLoaded] = useState();
    // Apps usually write the decoders inline; a new object alone must not read the file again
    const latest = useRef(decoders);
    latest.current = decoders;
    const now = useMemo(() => {
        if (model === undefined)
            return { status: "loading" };
        try {
            const mesh = readNow(model);
            return mesh ? { status: "ready", mesh } : { status: "loading" };
        }
        catch (error) {
            return { status: "error", error: asError(error) };
        }
    }, [model]);
    const pending = now.status === "loading" && model !== undefined;
    useEffect(() => {
        if (!pending)
            return undefined;
        let current = true;
        const done = (state) => {
            if (current)
                setLoaded({ model, attempt, state });
        };
        loadGltf(model, latest.current).then((mesh) => done({ status: "ready", mesh }), (error) => done({ status: "error", error: asError(error), retry: () => setAttempt((at) => at + 1) }));
        return () => {
            current = false;
        };
    }, [model, attempt, pending]);
    return pending && loaded?.model === model && loaded?.attempt === attempt ? loaded.state : now;
}
