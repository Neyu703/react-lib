/** What the header checkbox of a list shows, and which of the listed rows are picked. */
export interface SelectionState {
    checked: boolean;
    indeterminate: boolean;
    /** The listed ids that are selected, in list order. Bulk actions take these, so hidden rows are never hit. */
    picked: string[];
}
export declare function selectionState(ids: readonly string[], selected: readonly string[]): SelectionState;
/** `selected` with `id` added or removed. */
export declare const toggleSelected: (selected: readonly string[], id: string, on: boolean) => string[];
/** `selected` with all listed ids added or removed; ids outside the list keep their state. */
export declare const toggleAllSelected: (selected: readonly string[], ids: readonly string[], on: boolean) => string[];
