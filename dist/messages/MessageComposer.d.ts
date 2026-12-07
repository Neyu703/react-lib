import { type MessageContent } from "./draft.js";
interface Props {
    busy: boolean;
    label: string;
    giphyKey?: string;
    locale?: "de" | "en";
    buttonClassName?: string;
    onSend: (message: MessageContent) => Promise<boolean>;
}
export declare function MessageComposer({ busy, label, giphyKey, locale, buttonClassName, onSend }: Props): import("react").JSX.Element;
export {};
