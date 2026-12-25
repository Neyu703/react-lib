import { type ReactNode } from "react";
interface Props {
    id: string;
    /** Unterscheidet gleichzeitige Aufrufe desselben Dialogtyps. Die Position bleibt über `id` gespeichert. */
    instanceId?: string;
    /** Fixed per dialog: the launcher recognises the popup window by `Planner · <windowTitle>`. */
    windowTitle: string;
    open: boolean;
    onClose: () => void;
    children: ReactNode;
    className?: string;
    labelledBy?: string;
    describedBy?: string;
    /** Confirmations and progress are always fixed and modal, and never displaced by the dialog limit. */
    exempt?: boolean;
    /** Esc is ignored while true (running jobs cannot be cancelled). */
    blockEscape?: boolean;
}
export declare function Modal({ id, instanceId, windowTitle, open, onClose, children, className, labelledBy, describedBy, exempt, blockEscape, }: Props): import("react").ReactPortal;
export {};
