import { useEffect, useRef } from "react";
/** Returns a `run` that, while `blocked`, remembers the latest input and replays it once as soon as the block ends.
 *  For short, harmless blocks (an animation, a cooldown). Never use it for submitting or anything with consequences:
 *  there the input must be refused, not queued. */
export function useInputBuffer(run, blocked, { windowMs = 500 } = {}) {
    const pending = useRef(null);
    const latestRun = useRef(run);
    latestRun.current = run;
    useEffect(() => {
        const waiting = pending.current;
        if (blocked || !waiting)
            return;
        pending.current = null;
        if (Date.now() - waiting.at <= windowMs)
            latestRun.current(...waiting.args);
    }, [blocked, windowMs]);
    return (...args) => {
        if (blocked)
            pending.current = { args, at: Date.now() };
        else
            latestRun.current(...args);
    };
}
