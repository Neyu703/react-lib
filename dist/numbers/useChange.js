import { useState } from "react";
/** Remembers what a value was before it changed. */
export function useChange(value) {
    const [change, setChange] = useState({ now: value, before: undefined, run: 0 });
    if (Object.is(change.now, value))
        return change;
    const next = { now: value, before: change.now, run: change.run + 1 };
    setChange(next);
    return next;
}
