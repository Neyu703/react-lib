import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { GiphyAttribution } from "./GiphyPicker.js";
import { lookupGif } from "./giphy.js";
const labels = {
    de: { alt: "Animiertes GIF von GIPHY", loading: "GIF wird geladen …", unavailable: "GIF nicht verfügbar.", source: "Quelle" },
    en: { alt: "Animated GIF from GIPHY", loading: "Loading GIF …", unavailable: "GIF unavailable.", source: "Source" },
};
/** Lädt das ausgesuchte GIF beim Anbieter und zeigt die zugehörige Quelle an. */
export function GiphyMessage({ reference: { id, apiKey }, locale = "de", }) {
    const [gif, setGif] = useState();
    const text = labels[locale];
    useEffect(() => {
        const request = new AbortController();
        const timeout = setTimeout(() => {
            request.abort();
            setGif(null);
        }, 8000);
        void lookupGif({ id, apiKey }, request.signal)
            .then((result) => { if (!request.signal.aborted)
            setGif(result); }, () => { if (!request.signal.aborted)
            setGif(null); })
            .finally(() => clearTimeout(timeout));
        return () => {
            request.abort();
            clearTimeout(timeout);
        };
    }, [id, apiKey]);
    return (_jsxs("figure", { className: "message-giphy", children: [gif ? (_jsx("img", { className: "message-image", src: gif.previewUrl, alt: gif.title || text.alt, referrerPolicy: "no-referrer", onError: () => setGif(null) })) : (_jsx("span", { children: gif === undefined ? text.loading : text.unavailable })), _jsxs("figcaption", { className: "message-giphy-credit", children: [_jsx(GiphyAttribution, {}), gif && _jsxs("span", { children: [text.source, ": ", gif.attribution] })] })] }));
}
