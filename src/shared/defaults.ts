/** German default texts, the same on both platforms; every one can be replaced by a prop. */
export const CLEAR_SEARCH = "Suche leeren";
export const CLOSE = "Schließen";
export const UNDO = "Rückgängig";

/** Below this width a `Sheet` sits at the bottom edge, within reach of the thumb. */
export const SHEET_MAX_WIDTH = 600;

/** Percent within 0 to 100. */
export const clampPercent = (value: number): number => Math.min(100, Math.max(0, value));

/** `error` and `warning` interrupt a screen reader, `info` and `ok` wait. */
export const isUrgent = (tone: string): boolean => tone === "error" || tone === "warning";
