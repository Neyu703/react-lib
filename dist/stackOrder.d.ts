/** `order` with the `moving` ids gathered as one block at `index` among the others; their order among themselves stays. */
export declare function moveBlock(order: readonly string[], moving: readonly string[], index: number): string[];
/** The block moved one place up or down; it gathers at the first picked row. */
export declare function shiftBlock(order: readonly string[], moving: readonly string[], delta: -1 | 1): string[];
