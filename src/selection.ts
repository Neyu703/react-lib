/** What the header checkbox of a list shows, and which of the listed rows are picked. */
export interface SelectionState {
  checked: boolean;
  indeterminate: boolean;
  /** The listed ids that are selected, in list order. Bulk actions take these, so hidden rows are never hit. */
  picked: string[];
}

export function selectionState(ids: readonly string[], selected: readonly string[]): SelectionState {
  const chosen = new Set(selected);
  const picked = ids.filter((id) => chosen.has(id));
  const all = ids.length > 0 && picked.length === ids.length;
  return { checked: all, indeterminate: !all && picked.length > 0, picked };
}

/** `selected` with `id` added or removed. */
export const toggleSelected = (selected: readonly string[], id: string, on: boolean): string[] => {
  const rest = selected.filter((other) => other !== id);
  return on ? [...rest, id] : rest;
};

/** `selected` with all listed ids added or removed; ids outside the list keep their state. */
export const toggleAllSelected = (selected: readonly string[], ids: readonly string[], on: boolean): string[] => {
  const listed = new Set(ids);
  const rest = selected.filter((id) => !listed.has(id));
  return on ? [...rest, ...ids] : rest;
};
