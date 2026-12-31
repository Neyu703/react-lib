export type InputBufferOptions = {
    /** A buffered input older than this is dropped instead of replayed. */
    windowMs?: number;
};
/** Returns a `run` that, while `blocked`, remembers the latest input and replays it once as soon as the block ends.
 *  For short, harmless blocks (an animation, a cooldown). Never use it for submitting or anything with consequences:
 *  there the input must be refused, not queued. */
export declare function useInputBuffer<Args extends unknown[]>(run: (...args: Args) => void, blocked: boolean, { windowMs }?: InputBufferOptions): (...args: Args) => void;
