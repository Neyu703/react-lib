export function selectionState(ids, selected) {
    const chosen = new Set(selected);
    const picked = ids.filter((id) => chosen.has(id));
    const all = ids.length > 0 && picked.length === ids.length;
    return { checked: all, indeterminate: !all && picked.length > 0, picked };
}
/** `selected` with `id` added or removed. */
export const toggleSelected = (selected, id, on) => {
    const rest = selected.filter((other) => other !== id);
    return on ? [...rest, id] : rest;
};
/** `selected` with all listed ids added or removed; ids outside the list keep their state. */
export const toggleAllSelected = (selected, ids, on) => {
    const listed = new Set(ids);
    const rest = selected.filter((id) => !listed.has(id));
    return on ? [...rest, ...ids] : rest;
};
