import { type RefObject } from "react";
/** Puts the indicator under the selected tab after every render and when the bar is resized. The first placement
 *  happens without motion; `offsetLeft` is physical, so right-to-left bars need nothing of their own.
 *  `layout` names what is in the bar: the resize observer is only set up again when it changes. */
export declare function useTabIndicator(list: RefObject<HTMLElement | null>, indicator: RefObject<HTMLElement | null>, enabled: boolean, elastic: boolean, layout: string): void;
