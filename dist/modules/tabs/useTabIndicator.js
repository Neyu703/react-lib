import { useCallback, useLayoutEffect } from "react";
/** Puts the indicator under the selected tab after every render and when the bar is resized. The first placement
 *  happens without motion; `offsetLeft` is physical, so right-to-left bars need nothing of their own.
 *  `layout` names what is in the bar: the resize observer is only set up again when it changes. */
export function useTabIndicator(list, indicator, enabled, elastic, layout) {
    const place = useCallback(() => {
        const tab = list.current.querySelector('[aria-selected="true"]');
        const mark = indicator.current;
        const left = tab?.offsetLeft ?? 0;
        const width = tab?.offsetWidth ?? 0;
        if (!elastic) {
            mark.style.right = "";
            mark.style.left = "";
            mark.style.width = `${width}px`;
            mark.style.transform = `translateX(${left}px)`;
            return;
        }
        // Both edges are placed on their own, so that the styles can let the leading one run ahead
        const before = Number.parseFloat(mark.style.left);
        if (left !== before)
            mark.dataset.dir = left < before ? "back" : "forward";
        mark.style.width = "";
        mark.style.transform = "";
        mark.style.left = `${left}px`;
        // Negative past the visible part of a scrolled bar, which is fine
        mark.style.right = `${list.current.clientWidth - left - width}px`;
    }, [list, indicator, elastic]);
    useLayoutEffect(() => {
        if (enabled)
            place();
    });
    useLayoutEffect(() => {
        if (!enabled)
            return undefined;
        const bar = list.current;
        const mark = indicator.current;
        const frame = requestAnimationFrame(() => mark.setAttribute("data-ready", ""));
        const observer = typeof ResizeObserver === "function" ? new ResizeObserver(place) : null;
        observer?.observe(bar);
        bar.querySelectorAll('[role="tab"]').forEach((tab) => observer?.observe(tab));
        return () => {
            cancelAnimationFrame(frame);
            observer?.disconnect();
        };
    }, [list, indicator, enabled, layout, place]);
}
