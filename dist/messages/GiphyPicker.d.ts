import { type GiphyGif } from "./giphy.js";
export declare function GiphyAttribution(): import("react").JSX.Element;
export declare function GiphySource({ gif }: {
    gif: GiphyGif;
}): import("react").JSX.Element;
interface Props {
    apiKey: string;
    disabled: boolean;
    onSelect: (gif: GiphyGif) => void;
    locale?: "de" | "en";
    buttonClassName?: string;
}
export declare function GiphyPicker({ apiKey, disabled, onSelect, locale, buttonClassName }: Props): import("react").JSX.Element;
export {};
