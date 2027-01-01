import { type KeyboardEvent } from "react";
interface Options {
    value: string;
    onChange: (value: string) => void;
    /** The value as the text of the input. */
    format: (value: string) => string;
    /** Typed text as a value; "" when it is none. */
    parse: (text: string) => string;
}
/** What DateField and WeekField share: the typed text that follows `value`, and the calendar popover. */
export declare function useCalendarField({ value, onChange, format, parse }: Options): {
    text: string;
    setText: import("react").Dispatch<import("react").SetStateAction<string>>;
    open: boolean;
    close: () => void;
    position: {
        top: number;
        left: number;
    };
    rootRef: import("react").RefObject<HTMLSpanElement | null>;
    popoverRef: import("react").RefObject<HTMLDivElement | null>;
    toggle: () => void;
    commit: (raw: string) => void;
    onKeyDown: (event: KeyboardEvent) => void;
};
export {};
