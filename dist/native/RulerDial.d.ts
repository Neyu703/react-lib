import type { RulerDialContract } from "../shared/contracts.js";
/**
 * A number ruler under a fixed needle: swipe it, and it coasts on and locks into a number; the needle leans with the
 * speed. A tap takes the number there, a screen reader changes the value by swiping up and down.
 */
export declare function RulerDial({ label, value, onChange, min, max, step, major, disabled, id, format, }: RulerDialContract): import("react").JSX.Element;
