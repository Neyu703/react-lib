import { type RefObject } from "react";
/** The animation length of the setting Animationen (`--motion`) in ms; 0 when switched off. */
export declare function motionMs(): number;
/**
 * Moves the elements marked `data-tile` smoothly when `token` changes (First, Last, Invert, Play): the ones that stay
 * glide to their new place, new ones grow in and removed ones fade out where they were. Needs `position: relative` on the
 * container. Without Web Animations (old webviews, tests) or with the animations switched off nothing moves.
 */
export declare function useFlip(container: RefObject<HTMLElement | null>, token: unknown): void;
