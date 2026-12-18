import { taskEnded, taskSlow, taskStarted } from "./slice.js";
/**
 * Connects request code with the store: `track` lists a task while the work runs and removes it in `finally`, so a failed request cannot leave the line stuck.
 * Ids count up per sink, so create one sink per store.
 */
export function createActivitySink(dispatch, { slowAfterMs = 4000, hideBelowMs = 0 } = {}) {
    let nextId = 1;
    const track = async (label, work) => {
        const id = nextId;
        nextId += 1;
        const slowTimer = setTimeout(() => {
            dispatch(taskSlow(id));
        }, slowAfterMs);
        const show = () => {
            dispatch(taskStarted({ id, label, since: Date.now() }));
        };
        let showTimer;
        if (hideBelowMs > 0)
            showTimer = setTimeout(show, hideBelowMs);
        else
            show();
        try {
            return await (typeof work === "function" ? work() : work);
        }
        finally {
            clearTimeout(slowTimer);
            clearTimeout(showTimer);
            dispatch(taskEnded(id));
        }
    };
    return { track };
}
