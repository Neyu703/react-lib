import { type DependencyList, type RefObject } from "react";
/**
 * Keeps a scrolling container at its end while its content changes (log output, chat).
 * The container follows the end only while the user is within `threshold` pixels of it; scrolling
 * up stops following, scrolling back to the end resumes. `deps` are the values that change the content.
 */
export declare function useStickToEnd(ref: RefObject<HTMLElement | null>, deps: DependencyList, threshold?: number): void;
