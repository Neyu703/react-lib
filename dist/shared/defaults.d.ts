/** German default texts, the same on both platforms; every one can be replaced by a prop. */
export declare const CLEAR_SEARCH = "Suche leeren";
export declare const CLOSE = "Schlie\u00DFen";
export declare const UNDO = "R\u00FCckg\u00E4ngig";
export declare const LOADING = "L\u00E4dt \u2026";
export declare const LESS = "Weniger";
export declare const MORE = "Mehr";
export declare const FOLD = "Ein- oder ausklappen";
export declare const CLEAR_SELECTION = "Auswahl aufheben";
export declare const BEFORE = "Vorher";
export declare const AFTER = "Nachher";
export declare const countPicked: (count: number) => string;
/** Below this width a `Sheet` sits at the bottom edge, within reach of the thumb. */
export declare const SHEET_MAX_WIDTH = 600;
/** Percent within 0 to 100. */
export declare const clampPercent: (value: number) => number;
/** `error` and `warning` interrupt a screen reader, `info` and `ok` wait. */
export declare const isUrgent: (tone: string) => boolean;
/** Signs beside the change of a key figure. */
export declare const STAT_ARROWS: {
    readonly up: "▲";
    readonly down: "▼";
    readonly same: "●";
};
