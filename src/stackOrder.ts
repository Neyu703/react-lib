/** `order` with the `moving` ids gathered as one block at `index` among the others; their order among themselves stays. */
export function moveBlock(order: readonly string[], moving: readonly string[], index: number): string[] {
  const set = new Set(moving);
  const rest = order.filter((id) => !set.has(id));
  const block = order.filter((id) => set.has(id));
  const at = Math.min(rest.length, Math.max(0, index));
  return [...rest.slice(0, at), ...block, ...rest.slice(at)];
}

/** The block moved one place up or down; it gathers at the first picked row. */
export function shiftBlock(order: readonly string[], moving: readonly string[], delta: -1 | 1): string[] {
  const set = new Set(moving);
  const first = order.findIndex((id) => set.has(id));
  // rows before the first picked one all stay, so its index is the block's place among the others
  return first === -1 ? [...order] : moveBlock(order, moving, first + delta);
}
