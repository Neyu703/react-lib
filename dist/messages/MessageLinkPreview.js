import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
const labels = {
    de: { load: "Vorschau laden", loading: "Vorschau wird geladen …", unavailable: "Keine Vorschau verfügbar." },
    en: { load: "Load preview", loading: "Loading preview …", unavailable: "No preview available." },
};
function defaultLink(url, title) {
    return _jsx("a", { href: url, target: "_blank", rel: "noopener noreferrer", children: title });
}
/** Zeigt eine per Benutzeraktion geladene Linkvorschau an. Die App stellt den Abruf bereit. */
export function MessageLinkPreview({ url, loadPreview, renderLink = defaultLink, locale = "de", buttonClassName, }) {
    const [preview, setPreview] = useState();
    const text = labels[locale];
    function load() {
        setPreview("loading");
        void loadPreview(url).then(setPreview, () => setPreview(null));
    }
    if (preview === undefined) {
        return (_jsx("button", { type: "button", className: buttonClassName ? `message-preview-button ${buttonClassName}` : "message-preview-button", onClick: load, children: text.load }));
    }
    if (preview === "loading")
        return _jsx("span", { role: "status", children: text.loading });
    if (preview === null)
        return _jsx("span", { role: "status", children: text.unavailable });
    const host = new URL(url).hostname;
    return (_jsxs("figure", { className: "message-link-preview", children: [preview.thumbnail && _jsx("img", { src: preview.thumbnail, alt: "" }), _jsxs("figcaption", { children: [renderLink(url, preview.title || host), preview.title && _jsx("small", { children: host }), preview.description && _jsx("span", { children: preview.description })] })] }));
}
