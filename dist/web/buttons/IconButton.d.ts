import type { ButtonHTMLAttributes } from "react";
import { CheckIcon, CloseIcon, EditIcon, ExitIcon, GridIcon, PanelIcon, PlusIcon, RefreshIcon, ServerIcon, SlidersIcon, SwapIcon, TerminalIcon, TrashIcon, WrenchIcon } from "../display/icons.js";
declare const ICONS: {
    readonly edit: typeof EditIcon;
    readonly trash: typeof TrashIcon;
    readonly save: typeof CheckIcon;
    readonly close: typeof CloseIcon;
    readonly plus: typeof PlusIcon;
    readonly swap: typeof SwapIcon;
    readonly refresh: typeof RefreshIcon;
    readonly exit: typeof ExitIcon;
    readonly terminal: typeof TerminalIcon;
    readonly sliders: typeof SlidersIcon;
    readonly panel: typeof PanelIcon;
    readonly wrench: typeof WrenchIcon;
    readonly grid: typeof GridIcon;
    readonly server: typeof ServerIcon;
};
export type IconName = keyof typeof ICONS;
type Props = {
    icon: IconName;
    label: string;
    text?: string;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label" | "title" | "children">;
/** A square button with an icon instead of text (or, with `text`, icon plus visible text); the label is its accessible name and its tooltip. Use `primary` for save/add, `danger-solid` for delete. `aria-pressed` makes it a toggle. */
export declare function IconButton({ icon, label, text, className, type, ...rest }: Props): import("react").JSX.Element;
export {};
