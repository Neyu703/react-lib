/** Runs `update`, which opens or closes a dialog, so that the dialog grows out of `trigger` and shrinks back into it.
 *  Without View Transitions, with motion off or reduced, `update` just runs. */
export declare function morphDialog(trigger: HTMLElement, update: () => void): void;
