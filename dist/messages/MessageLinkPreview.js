import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
const labels = {
    de: { load: "Vorschau laden", loading: "Vorschau wird geladen …", unavailable: "Keine Vorschau verfügbar.", retry: "Erneut versuchen" },
    en: { load: "Load preview", loading: "Loading preview …", unavailable: "No preview available.", retry: "Try again" },
};
function defaultLink(url, title) {
    return _jsx("a", { href: url, target: "_blank", rel: "noopener noreferrer", children: title });
}
/** Zeigt eine per Benutzeraktion geladene Linkvorschau an. Die App stellt den Abruf bereit.
 *  Schlägt der Abruf fehl, lässt er sich per Knopf wiederholen; eine Antwort gehört immer zu der Adresse, für die sie angefordert wurde. */
export function MessageLinkPreview({ url, loadPreview, renderLink = defaultLink, locale = "de", buttonClassName, }) {
    const [loaded, setLoaded] = useState({ url: "" });
    const text = labels[locale];
    const preview = loaded.url === url ? loaded.preview : undefined;
    const buttonClass = buttonClassName ? `message-preview-button ${buttonClassName}` : "message-preview-button";
    function load() {
        const requested = url;
        const settle = (result) => setLoaded((current) => (current.url === requested ? { url: requested, preview: result } : current));
        setLoaded({ url: requested, preview: "loading" });
        void loadPreview(requested).then(settle, () => settle(null));
    }
    if (preview === undefined) {
        return (_jsx("button", { type: "button", className: buttonClass, onClick: load, children: text.load }));
    }
    if (preview === "loading")
        return _jsx("span", { role: "status", children: text.loading });
    if (preview === null) {
        return (_jsxs(_Fragment, { children: [_jsx("span", { role: "status", children: text.unavailable }), " ", _jsx("button", { type: "button", className: buttonClass, onClick: load, children: text.retry })] }));
    }
    const host = new URL(url).hostname;
    return (_jsxs("figure", { className: "message-link-preview", children: [preview.thumbnail && _jsx("img", { src: preview.thumbnail, alt: "" }), _jsxs("figcaption", { children: [renderLink(url, preview.title || host), preview.title && _jsx("small", { children: host }), preview.description && _jsx("span", { children: preview.description })] })] }));
}
