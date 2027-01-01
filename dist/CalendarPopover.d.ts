import { type CSSProperties, type RefObject } from "react";
/** Height the open calendar needs below its top edge: 333px (six weeks) plus an 8px margin. */
export declare const CALENDAR_ROOM = 341;
/** Just below `anchor`, moved up or left so that a popover of this size stays inside the window. */
export declare function popoverPosition(anchor: HTMLElement, width: number, height: number): {
    top: number;
    left: number;
};
interface Props {
    popoverRef: RefObject<HTMLDivElement | null>;
    position: CSSProperties;
    /** Selected day (ISO); the month of it is shown first. With `weekly` its whole week is marked. */
    value: string;
    /** Days before this one (ISO) cannot be picked. */
    min?: string;
    required?: boolean;
    weekly?: boolean;
    label: string;
    onPick: (iso: string) => void;
}
/** Month calendar in a popover (shared by DateField and WeekField). It starts on the month of `value` each time it opens. */
export declare function CalendarPopover({ popoverRef, position, value, min, required, weekly, label, onPick, }: Props): import("react").JSX.Element;
export {};
