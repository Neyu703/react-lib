import type { RulerDialContract } from "../../shared/contracts.js";
/**
 * A number ruler under a fixed needle: swipe it, and it coasts on and locks into a number; the needle leans with the
 * speed. Also: click on a number, sideways scrolling, arrow keys, Page up/down, Home and End.
 */
export declare function RulerDial({ label, value, onChange, min, max, step, major, disabled, id, format, }: RulerDialContract): import("react").JSX.Element;
