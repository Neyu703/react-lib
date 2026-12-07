import { type ReactNode } from "react";
export type MessageLinkRenderer = (url: string, label: string) => ReactNode;
interface Props {
    text: string;
    formatted?: boolean;
    renderLink?: MessageLinkRenderer;
    className?: string;
}
/** Zeigt den Nachrichten-Klartext oder die freigegebene kleine Markdown-Teilmenge an. */
export declare function MessageText({ text, formatted, renderLink, className }: Props): import("react").JSX.Element;
export {};
