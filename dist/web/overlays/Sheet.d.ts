import type { SheetContract } from "../../shared/contracts.js";
/**
 * A modal dialog with title and close button: at the bottom edge on narrow windows, centred on wider ones. Escape and a
 * click beside it close it too. For dialogs that float, move or remember their place use `Modal`.
 */
export declare function Sheet({ open, onClose, title, closeLabel, tall, children, className }: SheetContract & {
    className?: string;
}): import("react").JSX.Element | null;
