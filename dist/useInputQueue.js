import { useEffect, useRef, useState } from "react";
/** Like `useInputBuffer`, but every input waits its turn: while `blocked` they line up, and each time the block ends
 *  the oldest one runs. `run` should block again, else the queue empties at once. `queue` is what still waits.
 *  Never use it for submitting or anything with consequences. */
export function useInputQueue(run, blocked, { max = 5 } = {}) {
    const [queue, setQueue] = useState([]);
    const nextId = useRef(0);
    const latestRun = useRef(run);
    latestRun.current = run;
    useEffect(() => {
        const [first, ...rest] = queue;
        if (blocked || !first)
            return;
        setQueue(rest);
        latestRun.current(...first.args);
    }, [blocked, queue]);
    const push = (...args) => {
        if (!blocked && queue.length === 0) {
            latestRun.current(...args);
            return;
        }
        const id = nextId.current++;
        setQueue((waiting) => (waiting.length < max ? [...waiting, { id, args }] : waiting));
    };
    return { push, queue };
}
