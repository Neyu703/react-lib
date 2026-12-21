/** Free space a floating dialog keeps to every edge of the window: it never touches or leaves it. */
export declare const WINDOW_MARGIN = 16;
export declare function moveTo(dialog: HTMLDialogElement, left: number, top: number): void;
/** Takes the dialog's current place as the wanted one, relative to the free space inside the margins. */
export declare function remember(dialog: HTMLDialogElement): void;
export declare const wanted: (dialog: HTMLDialogElement) => {
    x: number;
    y: number;
};
/**
 * Puts the dialog where the wanted fractions say, for the current window size. A size remembered from a larger
 * window (or set by the user's resizing) is cut to the window minus the margins, so the dialog always fits inside.
 */
export declare function place(dialog: HTMLDialogElement): void;
/** Versetzt einen neuen Dialog, damit die Titelzeilen der bereits offenen Dialoge erreichbar bleiben. */
export declare function placeAlongsideDialogs(dialog: HTMLDialogElement): void;
