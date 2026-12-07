type GiphyReference = {
    id: string;
    apiKey: string;
};
/** Lädt das ausgesuchte GIF beim Anbieter und zeigt die zugehörige Quelle an. */
export declare function GiphyMessage({ reference: { id, apiKey }, locale, }: {
    reference: GiphyReference;
    locale?: "de" | "en";
}): import("react").JSX.Element;
export {};
