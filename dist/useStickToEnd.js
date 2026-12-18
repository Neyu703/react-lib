import { useEffect, useLayoutEffect, useRef } from "react";
/**
 * Keeps a scrolling container at its end while its content changes (log output, chat).
 * The container follows the end only while the user is within `threshold` pixels of it; scrolling
 * up stops following, scrolling back to the end resumes. `deps` are the values that change the content.
 */
export function useStickToEnd(ref, deps, threshold = 80) {
    const stick = useRef(true);
    useEffect(() => {
        const element = ref.current;
        if (element === null)
            return;
        const onScroll = () => {
            stick.current = element.scrollHeight - element.scrollTop - element.clientHeight < threshold;
        };
        element.addEventListener("scroll", onScroll);
        return () => element.removeEventListener("scroll", onScroll);
    }, [ref, threshold]);
    useLayoutEffect(() => {
        const element = ref.current;
        if (element !== null && stick.current)
            element.scrollTop = element.scrollHeight;
    }, deps);
}
