export declare const LIST_ITEM: RegExp;
type Emphasis = "bold" | "italic" | "bold-italic";
type InlinePart = {
    text: string;
    emphasis?: Emphasis;
};
/** Trennt die unterstützte Textformatierung von Klartext und erhält Sterne in Webadressen. */
export declare function messageInlineParts(text: string): InlinePart[];
/** Entfernt die Formatierung für Clients, die nur Klartext anzeigen. */
export declare function messagePlainText(text: string): string;
export declare function messageLinks(text: string): Generator<{
    href: string;
    label: string;
    index: number;
}, void, unknown>;
/** Wählt die erste HTTPS-Adresse für eine Vorschau am Standardport. */
export declare function firstPreviewLink(text: string): string | undefined;
/** Der gesendete Text des Editors: Zeilen aus Blöcken und Umbrüchen, Aufzählungspunkte als „- “, Fett, Kursiv und beides als `**`, `*` und `***`. */
export declare function editorText(root: Node): string;
export {};
