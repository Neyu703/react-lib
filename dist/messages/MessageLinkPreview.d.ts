import type { MessageLinkRenderer } from "./MessageText.js";
export interface LinkPreview {
    title: string;
    description: string;
    thumbnail: string;
}
interface Props {
    url: string;
    loadPreview: (url: string) => Promise<LinkPreview | null>;
    renderLink?: MessageLinkRenderer;
    locale?: "de" | "en";
    buttonClassName?: string;
}
/** Zeigt eine per Benutzeraktion geladene Linkvorschau an. Die App stellt den Abruf bereit.
 *  Schlägt der Abruf fehl, lässt er sich per Knopf wiederholen; eine Antwort gehört immer zu der Adresse, für die sie angefordert wurde. */
export declare function MessageLinkPreview({ url, loadPreview, renderLink, locale, buttonClassName, }: Props): import("react").JSX.Element;
export {};
