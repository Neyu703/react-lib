export declare const MAX_GIPHY_QUERY_CHARS = 50;
export declare function validGiphyKey(key: unknown): key is string;
export interface GiphyGif {
    id: string;
    title: string;
    thumbnailUrl: string;
    previewUrl: string;
    attribution: string;
    pageUrl: string;
}
export declare function searchGiphy(key: string, query: string | null, signal: AbortSignal): Promise<GiphyGif[]>;
export declare function lookupGif({ id, apiKey }: {
    id: string;
    apiKey: string;
}, signal: AbortSignal): Promise<GiphyGif | null>;
