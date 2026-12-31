import type { SheetContract } from "../shared/contracts.js";
/**
 * A dialog with title and close button: at the bottom edge on a phone, centred on wider windows. It is unmounted after
 * closing, not just hidden: react-native-web's `Modal` can stay visible with old content otherwise.
 */
export declare function Sheet({ open, onClose, title, closeLabel, tall, children }: SheetContract): import("react").JSX.Element | null;
