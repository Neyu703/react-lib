import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useRef, useState } from "react";
import { MAX_GIPHY_QUERY_CHARS, searchGiphy } from "./giphy.js";
// Offizielles PNG aus dem GIPHY-Attributionspaket: https://media.giphy.com/giphy-attribution-marks.zip
const giphyAttribution = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMgAAAAaCAYAAADyrhO6AAAACXBIWXMAAAsTAAALEwEAmpwYAAAAGXRFWHRTb2Z0d2FyZQBBZG9iZSBJbWFnZVJlYWR5ccllPAAABXlJREFUeNrsXDGMG0UUnUsCOBHgpUFGSNh029mIApMmi5QiFWe6dGcoclTcUSDR5agpzhESilM5HR2+zl32umsi7XVGOok9UbAFxR5KyEIUzE54Cz+fv95de33nmHnSyN6ZnZ3Zmf/+f3/OydpkMlEGBgYyLpglOC3ccQvdfvTgZfX1Dw9wta36fc+soSHIKuNKobv/fCayW2b5DEFWGp8pdaw/ryoVfhiXzA6PnmhSNHHVVZubTvzpxpHENatpCLJy+EapOj4HE3VjJ7PDt08JcQ9XG6TFEMQQxCAFDUSSsGBO0o1LJy7rQtteXHoC8booFE4Bouooqec4xGfWs7dz3udgvi1WP0S9yvEMD+MZgqwYNlD2mbGmQRvRgEg1Cesod2E04T9knJ435cmp9HNvgoTdjGdbokOQx9Fk2BLmo+t91l+Tpsru7eVd8HPG5lYWLXj5ZgHy9RY0l3UYb1lwQTqOgUCEqhAxc8/FRJDlhfaEX9GKL/bf3/zl98iyXrz09m52/4FgHBonkBgt1n6YV3bMiCuIIoOSntfFGlXZGB0QQJKUJ4LcMgR5LtHv681/Jpn/+a3+1snjoPL4yRuv5jCepmAcHZY7OCRqOCrP6Vo67jLj3xYMtFMiQUK85/dC1PCm5CPhoghyLS41VncQlzHRe/SeMTYjiMt1TGzEJusSzdhC0exvC2MF6C95gGQeNcxBCUlZILT5Kcmm9K4+ntNh/Srk/YaL5MwrL7z+8MK5l6yL56sPM27tCHWOkAS7WHNrTnJIa5nsbT0jz5gHQ0gmSsQ6xq7PI61mIUiNLISGDcO4DSPpwgiHuG6jTrdHuHbx3QahWowgyUbxsRRL8HyUZJwkGavgu8c2PBTaajCahuDVaphLYlDJGAGKA0ImpGvgPReKd1776Cj+eDMuRxm3OoJxeFNOdbJOk+bx8vWc9/YEkjZy9NvG+1YZSeaSVrNKLOoltNf+EsZu4+VuM6+dTP4ABLBRbxOSKWK8bg7vzttCGCklm8fIRRebtrVJtAiEzeVypII6G156RJLhYIkEWlWIoFknQ2V6eStF5k1Dc8axEim6myE5w9MgiLSQEQyMG3OEyVswnpARxMdm2TA8vpEt5kECJtEST98m7VQiReR6lPIOB7jXFgy8hoWt4LtP5jcknjhQ5o93GjdRsiTRItCDw5KIvzfPuEUJQo22ASP0UnR/QhJq/A6eUYHRXicECQqw3GEywofkaZS46BGRcRZIUiH1HsmZlh2NJZjDYYkJelqU+JHVHc8qrWYlSEjkyRhGEsG4W/DIEZFNNkniPWLYIfqMGWG4LEjzzB4hpu77HWsfTZFYFG3yLmqKxPJB5g4ZKxQi17LgkEmWDsnvdtjpmKuK/pBytvlknZJ9ruS/pG8UkFpSXXiaBEnLC0ZEcoxJtFEsVwjgiUfE0NuCvEoM2mEG6zGiamP9VP33fJ3LM19oszEXL8XILZJ3tJaYDBJcRpAq6riRWiWeLB0LRprYS57IITlE56wXsghBpkkgH4tApU9yzBuyjWsTEgUkCkVsrJqQg3CvEGLca+S5vrDxCTlpWwSiHqS8K406geAcwhSvtQzQmnxLSIJ9SMIQ+9QsccwBi0wrgSIEGeWILlmeYizImWHBsQaCMQ+mtKucbUXelcq8ZYQPybIrnG5t5OhrAJjfYq0udBS5VbDPx4YghiD/J+i/Q32g/v717zTs4b6BWbL5knSD5w9Jcm6pf3/OY5FDDy8lt9zJyCnW5phT1rOL3lfGnAxBzhQ/XX76T25VZLXWfp0tmX3vE1W59Js6vvhI/XGjePfk2No1m1GAcea//Tmlhb6vylzo/cm7Z38EanIQAwMTQUwEMTBIw18CDAAYmZzcjwTs3QAAAABJRU5ErkJggg==";
const captions = {
    de: {
        panel: "GIF-Suche", query: "GIF oder Meme suchen", search: "Suchen", trending: "Beliebt",
        close: "Schließen", loading: "GIFs werden gesucht …", error: "Die GIF-Suche ist gerade nicht verfügbar.",
        retry: "Erneut versuchen", results: "GIF-Suchergebnisse", empty: "Keine GIFs gefunden.",
    },
    en: {
        panel: "GIFs and memes", query: "Search GIFs and memes", search: "Search", trending: "Trending",
        close: "Close", loading: "Searching GIFs …", error: "GIPHY search is unavailable.",
        retry: "Retry", results: "Search results", empty: "No GIFs found.",
    },
};
export function GiphyAttribution() {
    return _jsx("img", { className: "giphy-picker__attribution", alt: "Powered by GIPHY", src: giphyAttribution });
}
export function GiphySource({ gif }) {
    return _jsx("a", { className: "giphy-picker__source", href: gif.pageUrl, target: "_blank", rel: "noopener noreferrer", children: gif.attribution });
}
export function GiphyPicker({ apiKey, disabled, onSelect, locale, buttonClassName, toggleClassName }) {
    const [open, setOpen] = useState(false);
    const trigger = useRef(null);
    const panelId = useId();
    function close() {
        setOpen(false);
        trigger.current?.focus();
    }
    return (_jsxs("div", { className: "giphy-picker", children: [_jsx("button", { ref: trigger, type: "button", className: toggleClassName ?? buttonClassName, "aria-expanded": open, "aria-controls": open ? panelId : undefined, disabled: disabled, onClick: () => setOpen(!open), children: "GIFs & Memes" }), open && (_jsx(GiphySearch, { id: panelId, apiKey: apiKey, disabled: disabled, locale: locale, buttonClassName: buttonClassName, onClose: close, onSelect: (gif) => {
                    onSelect(gif);
                    close();
                } }, apiKey))] }));
}
function GiphySearch({ id, apiKey, disabled, onClose, onSelect, locale = "de", buttonClassName, }) {
    const labels = captions[locale];
    const [query, setQuery] = useState("");
    const [search, setSearch] = useState({ status: "idle" });
    const request = useRef(null);
    const input = useRef(null);
    const firstResult = useRef(null);
    useEffect(() => {
        input.current?.focus();
        return () => request.current?.abort();
    }, []);
    async function submit(term) {
        if (term === "" || disabled)
            return;
        request.current?.abort();
        const controller = new AbortController();
        request.current = controller;
        setSearch({ status: "loading" });
        try {
            const gifs = await searchGiphy(apiKey, term, controller.signal);
            if (!controller.signal.aborted)
                setSearch({ status: "results", gifs });
        }
        catch {
            if (!controller.signal.aborted)
                setSearch({ status: "error", query: term });
        }
    }
    return (_jsxs("section", { id: id, className: "giphy-picker__panel", "aria-label": labels.panel, onKeyDown: (event) => {
            if (event.key === "Escape") {
                event.preventDefault();
                event.stopPropagation();
                onClose();
            }
        }, children: [_jsxs("form", { className: "giphy-picker__controls", onSubmit: (event) => { event.preventDefault(); void submit(query.trim()); }, children: [_jsx("input", { ref: input, type: "search", value: query, placeholder: labels.query, "aria-label": labels.query, autoComplete: "off", maxLength: MAX_GIPHY_QUERY_CHARS, disabled: disabled, onChange: (event) => {
                            request.current?.abort();
                            setSearch({ status: "idle" });
                            setQuery(event.target.value);
                        }, onKeyDown: (event) => {
                            if (event.key === "ArrowDown" && firstResult.current) {
                                event.preventDefault();
                                firstResult.current.focus();
                            }
                        } }), _jsx("button", { type: "submit", className: buttonClassName, disabled: disabled || !query.trim(), children: labels.search }), _jsx("button", { type: "button", className: buttonClassName, disabled: disabled, onClick: () => { setQuery(""); void submit(null); }, children: labels.trending }), _jsx("button", { type: "button", className: buttonClassName, onClick: onClose, children: labels.close })] }), search.status === "loading" && _jsx("p", { role: "status", children: labels.loading }), search.status === "error" && (_jsxs("div", { className: "giphy-picker__controls", children: [_jsx("p", { role: "alert", children: labels.error }), _jsx("button", { type: "button", className: buttonClassName, disabled: disabled, onClick: () => void submit(search.query), children: labels.retry })] })), search.status === "results" && (search.gifs.length ? (_jsx("ul", { className: "giphy-picker__results", "aria-label": labels.results, children: search.gifs.map((gif, index) => (_jsxs("li", { children: [_jsx("button", { ref: index === 0 ? firstResult : undefined, type: "button", "aria-label": locale === "en" ? `Choose ${gif.title} · ${gif.attribution}` : gif.title, className: buttonClassName, disabled: disabled, onClick: () => onSelect(gif), children: _jsx("img", { alt: "", src: gif.thumbnailUrl, referrerPolicy: "no-referrer", decoding: "async" }) }), _jsx(GiphySource, { gif: gif })] }, gif.id))) })) : _jsx("p", { role: "status", children: labels.empty })), _jsx(GiphyAttribution, {})] }));
}
