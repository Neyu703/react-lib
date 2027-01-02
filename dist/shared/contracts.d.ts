import type { ReactNode } from "react";
export type ButtonVariant = "primary" | "secondary" | "danger" | "danger-outline" | "plain";
export type ButtonSize = "small" | "normal" | "big";
export interface ButtonContract {
    /** `primary` for the one main action, `plain` for text without a surface, `danger` for destructive ones. */
    variant?: ButtonVariant;
    size?: ButtonSize;
    disabled?: boolean;
    /** Shows a spinner and swallows presses. */
    loading?: boolean;
    onClick?: () => void;
    children?: ReactNode;
    "aria-label"?: string;
}
export interface SearchFieldContract {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    /** Hint inside the empty field; defaults to `label`. */
    placeholder?: string;
    /** Name of the button that empties the field. */
    clearLabel?: string;
}
export interface EmptyStateContract {
    /** What is missing, e.g. "Noch keine Einträge". */
    title: string;
    /** Why it is empty or what happens next. */
    children?: ReactNode;
    icon?: ReactNode;
    /** The next step, usually one `Button`. */
    action?: ReactNode;
    /** Level of the title in the page outline. */
    level?: 2 | 3 | 4;
}
/** Tone of a message: `error` and `warning` are announced at once, `info` and `ok` politely. */
export type FeedbackKind = "info" | "ok" | "warning" | "error";
export interface FeedbackAction {
    label: string;
    onClick: () => void;
}
export interface NoticeContract {
    tone: FeedbackKind;
    children: ReactNode;
    /** Optional button next to the text, e.g. "Erneut versuchen". */
    action?: FeedbackAction;
    /** Shows a close button when given; the app decides what dismissing does. */
    onDismiss?: () => void;
    dismissLabel?: string;
}
export interface ProgressBarContract {
    /** Percent done, 0 to 100 (values outside are clamped). Leave out for an indeterminate bar. */
    value?: number;
    /** Accessible name of the bar; the app says what is progressing. */
    label: string;
}
export interface SegmentedContract<T extends string = string> {
    label: string;
    /** [value, text, tooltip?] */
    options: readonly (readonly [value: T, text: string, hint?: string])[];
    value: T;
    onPick: (value: T) => void;
    id: string;
}
export interface SelectContract<T extends string = string> {
    id: string;
    label: string;
    value: T;
    onChange: (value: T) => void;
    /** [value, text, disabled?] */
    options: readonly (readonly [value: T, text: string, disabled?: boolean])[];
    disabled?: boolean;
}
export interface SwitchContract {
    checked: boolean;
    onChange: (on: boolean) => void;
    id?: string;
    disabled?: boolean;
    children: ReactNode;
}
export interface ChipContract {
    /** What is filtered or picked. */
    children: string;
    onRemove: () => void;
    /** Says what the press does, e.g. "Filter Audio entfernen". */
    removeLabel: string;
}
export interface ExternalLinkContract {
    href: string;
    children: string;
}
export interface UndoBarContract {
    /** What just happened, e.g. "3 Einträge entfernt". */
    children: ReactNode;
    onUndo: () => void;
    undoLabel?: string;
}
export interface BarAction {
    /** Unique within the bar. */
    id: string;
    label: string;
    icon: ReactNode;
    onClick: () => void;
    disabled?: boolean;
}
export interface ActionBarContract {
    /** Accessible name of the bar. */
    label: string;
    actions: readonly BarAction[];
    /** Locks all actions, e.g. while nothing is picked. */
    disabled?: boolean;
}
export interface SheetContract {
    open: boolean;
    onClose: () => void;
    title: string;
    closeLabel?: string;
    /** For content that scrolls by itself, such as a long list; otherwise the sheet fits its content. */
    tall?: boolean;
    children?: ReactNode;
}
export interface ListGroupContract {
    title?: string;
    /** Small print below the group. */
    footer?: string;
    /** `ListRow`, `SwitchRow` or own rows. */
    children: ReactNode;
}
export interface ListRowContract {
    label: string;
    /** What is currently chosen, shown at the end of the row. */
    value?: string;
    icon?: ReactNode;
    /** Fill of the small tile behind the icon. */
    iconColor?: string;
    /** Without it the row only shows something. */
    onClick?: () => void;
    disabled?: boolean;
    /** Marks the row whose page is open next to the list. */
    current?: boolean;
    /** `page` opens one, `chosen` and `unchosen` make it one of several values; an action like "Abmelden" gets nothing. */
    trailing?: "page" | "chosen" | "unchosen";
}
export interface SwitchRowContract {
    label: string;
    checked: boolean;
    onChange: (on: boolean) => void;
    icon?: ReactNode;
    iconColor?: string;
    disabled?: boolean;
}
export type StatusTone = "ok" | "warn" | "fail" | "neutral";
export interface StatusPillContract {
    tone: StatusTone;
    /** Announce changes to screen readers (role="status"). */
    live?: boolean;
    children: ReactNode;
}
export interface SpinnerContract {
    /** Accessible name of the spinner. */
    label?: string;
    /** Small variant for inline use next to text. */
    small?: boolean;
}
export interface LoadingContract {
    loading: boolean;
    /** Shown while loading; three lines by default. */
    fallback?: ReactNode;
    /** What a screen reader says while it is busy. */
    label?: string;
    children?: ReactNode;
}
export interface StatChange {
    /** Readable without the arrow, e.g. "12 % mehr als im Vormonat". */
    text: string;
    direction: "up" | "down" | "same";
    /** Whether the change is good news; without it the text stays neutral. */
    good?: boolean;
}
export interface StatTileContract {
    label: string;
    value: ReactNode;
    unit?: string;
    change?: StatChange;
    /** Below the number, e.g. a `Sparkline`. */
    children?: ReactNode;
}
export interface CollapsibleContract {
    collapsed: boolean;
    onToggle: () => void;
    /** On the web shown beside the arrow while collapsed, on a phone the text of the row that folds the content. */
    title: ReactNode;
    id?: string;
    /** Name of the control that folds. */
    toggleLabel?: string;
    children: ReactNode;
}
export interface RulerDialContract {
    /** Accessible name. */
    label: string;
    value: number;
    /** Called for every number the ruler passes. */
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    /** Every how many steps a long, labelled tick stands. */
    major?: number;
    disabled?: boolean;
    id?: string;
    format?: (value: number) => string;
}
export interface StepperContract {
    /** Accessible name of the value. */
    label: string;
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
    id?: string;
    /** Text shown (and read out) instead of the bare number. */
    format?: (value: number) => string;
    decreaseLabel?: string;
    increaseLabel?: string;
}
/** Messages of a `NumberField`, shown once it was left. */
export interface NumberFieldTexts {
    invalid: string;
    range: (min: number, max: number) => string;
    required: string;
}
export interface NumberFieldContract {
    label: string;
    /** null while the field is empty or holds nothing valid. */
    value: number | null;
    /** Gets null as soon as the text is no valid number within the limits, so the app never keeps an outdated value. */
    onChange: (value: number | null) => void;
    min?: number;
    max?: number;
    /** Shown behind the number, e.g. "kg". */
    unit?: string;
    /** Decimal separator of the shown number; typing takes comma and dot. */
    locale?: string;
    required?: boolean;
    disabled?: boolean;
    id?: string;
    texts?: NumberFieldTexts;
}
export interface SelectionCheckboxContract {
    /** Accessible name, e.g. "Zeile Berlin wählen". */
    label: string;
    checked: boolean;
    /** Some, but not all, rows are picked. */
    indeterminate?: boolean;
    onChange: (on: boolean) => void;
    disabled?: boolean;
}
export interface BulkBarContract {
    /** Number of picked rows; the bar is empty at 0. */
    count: number;
    onClear: () => void;
    /** The actions, usually buttons. */
    children: ReactNode;
    countText?: (count: number) => string;
    clearLabel?: string;
}
export interface CompareSliderContract {
    /** Accessible name of the handle. */
    label: string;
    /** Shown left of the line, usually an image that fills the width. */
    before: ReactNode;
    /** Shown right of the line; it gives the slider its size, so `before` should have the same shape. */
    after: ReactNode;
    /** Share of `before` that is visible, 0 to 100. */
    value: number;
    onChange: (value: number) => void;
    beforeLabel?: string;
    afterLabel?: string;
    disabled?: boolean;
    id?: string;
}
export interface MorphMenuItem {
    id: string;
    label: string;
    icon?: ReactNode;
    disabled?: boolean;
    /** For destructive entries. */
    danger?: boolean;
}
export interface MorphMenuContract {
    /** Text of the button, e.g. "Erstellen". */
    label: string;
    items: readonly MorphMenuItem[];
    onSelect: (id: string) => void;
    /** Replaces the plus, which turns into a cross while the menu is open. */
    icon?: ReactNode;
    disabled?: boolean;
    id?: string;
}
