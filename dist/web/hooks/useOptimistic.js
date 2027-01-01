import { useCallback, useEffect, useRef, useState } from "react";
/** Instant feedback with rollback for one element (see `.is-leaving` / `.is-rollback` in the stylesheet). */
export function useOptimistic() {
    const ref = useRef(null);
    const [phase, setPhase] = useState("idle");
    const [height, setHeight] = useState(0);
    const mounted = useRef(true);
    useEffect(() => {
        mounted.current = true;
        return () => {
            mounted.current = false;
        };
    }, []);
    const run = useCallback(async (request, leave = false) => {
        if (leave) {
            setHeight(ref.current?.offsetHeight ?? 0);
            setPhase("leaving");
        }
        let result = null;
        try {
            result = await request();
        }
        finally {
            // A removed element is already gone; only a surviving one has something to roll back
            if ((!result || !result.ok) && mounted.current)
                setPhase("failed");
        }
        return result;
    }, []);
    const props = {
        ref,
        className: phase === "leaving" ? "is-leaving" : phase === "failed" ? "is-rollback" : "",
        style: phase === "leaving" ? { "--leave-height": `${height}px` } : undefined,
        onAnimationEnd: () => setPhase((current) => (current === "failed" ? "idle" : current)),
    };
    return { props, run };
}
