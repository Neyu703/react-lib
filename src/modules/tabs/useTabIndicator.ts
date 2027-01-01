import { type RefObject, useCallback, useLayoutEffect } from "react";

/** Puts the indicator under the selected tab after every render and when the bar is resized. The first placement
 *  happens without motion; `offsetLeft` is physical, so right-to-left bars need nothing of their own.
 *  `layout` names what is in the bar: the resize observer is only set up again when it changes. */
export function useTabIndicator(
  list: RefObject<HTMLElement | null>,
  indicator: RefObject<HTMLElement | null>,
  enabled: boolean,
  layout: string,
): void {
  const place = useCallback((): void => {
    const tab = list.current!.querySelector<HTMLElement>('[aria-selected="true"]');
    const mark = indicator.current!;
    mark.style.width = `${tab?.offsetWidth ?? 0}px`;
    mark.style.transform = `translateX(${tab?.offsetLeft ?? 0}px)`;
  }, [list, indicator]);

  useLayoutEffect(() => {
    if (enabled) place();
  });

  useLayoutEffect(() => {
    if (!enabled) return undefined;
    const bar = list.current!;
    const mark = indicator.current!;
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
