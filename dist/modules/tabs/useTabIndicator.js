import { useLayoutEffect } from "react";
/** Puts the indicator under the selected tab after every render and when the bar is resized. The first placement
 *  happens without motion; `offsetLeft` is physical, so right-to-left bars need nothing of their own. */
export function useTabIndicator(list, indicator, enabled) {
    useLayoutEffect(() => {
        if (!enabled)
            return undefined;
        const bar = list.current;
        const mark = indicator.current;
        const place = () => {
            const tab = bar.querySelector('[aria-selected="true"]');
            mark.style.width = `${tab?.offsetWidth ?? 0}px`;
            mark.style.transform = `translateX(${tab?.offsetLeft ?? 0}px)`;
        };
        place();
        const frame = requestAnimationFrame(() => mark.setAttribute("data-ready", ""));
        const observer = typeof ResizeObserver === "function" ? new ResizeObserver(place) : null;
        observer?.observe(bar);
        bar.querySelectorAll('[role="tab"]').forEach((tab) => observer?.observe(tab));
        return () => {
            cancelAnimationFrame(frame);
            observer?.disconnect();
        };
    });
}
