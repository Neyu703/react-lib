import { type RefObject } from "react";
/**
 * Moves the focus into a popup when it mounts (to `initial()`, else to the popup itself) and gives it back to the element that had it
 * before when the popup unmounts, unless the user has put the focus somewhere else meanwhile.
 */
export declare function useFocusScope(scope: RefObject<HTMLElement | null>, initial?: () => HTMLElement | null | undefined): void;
