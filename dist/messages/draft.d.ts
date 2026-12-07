import type { GiphyGif } from "./giphy.js";
type MessageLocale = "de" | "en";
export declare const MAX_MESSAGE_CHARS = 500;
export declare const MAX_RICH_TEXT_CHARS = 1000;
export declare const MAX_IMAGE_BYTES: number;
declare const IMAGE_TYPES: readonly ["image/png", "image/jpeg", "image/gif", "image/webp"];
export declare const ACCEPTED_IMAGES: string;
export interface ImageAttachment {
    mime: (typeof IMAGE_TYPES)[number];
    data: string;
}
export interface MessageContent {
    text: string;
    rich_text?: string;
    attachment?: ImageAttachment;
    giphy_id?: string;
}
export type DraftMedia = {
    kind: "image";
    attachment: ImageAttachment;
    name: string;
} | {
    kind: "giphy";
    gif: GiphyGif;
};
export declare function prepareMessage(draft: string, media?: DraftMedia, locale?: MessageLocale): {
    message: null;
    error: string;
} | {
    message: null;
    error: null;
} | {
    message: MessageContent;
    error: null;
};
export declare function readImage(file: File, locale?: MessageLocale): Promise<ImageAttachment>;
export declare function fetchImage(address: string, locale?: MessageLocale): Promise<File>;
export {};
