export interface QueuedInput<Args> {
    /** Stable key, e.g. for drawing the queue. */
    id: number;
    args: Args;
}
export type InputQueueOptions = {
    /** Further inputs are dropped while this many wait. */
    max?: number;
};
/** Like `useInputBuffer`, but every input waits its turn: while `blocked` they line up, and each time the block ends
 *  the oldest one runs. `run` should block again, else the queue empties at once. `queue` is what still waits.
 *  Never use it for submitting or anything with consequences. */
export declare function useInputQueue<Args extends unknown[]>(run: (...args: Args) => void, blocked: boolean, { max }?: InputQueueOptions): {
    push: (...args: Args) => void;
    queue: QueuedInput<Args>[];
};
