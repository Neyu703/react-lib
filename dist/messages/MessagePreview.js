import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { MessageText } from "./MessageText.js";
export function MessagePreview({ text, locale = "de" }) {
    const preview = _jsx(MessageText, { text: text, formatted: true, className: "message-composer__formatted" });
    if (locale === "en") {
        return _jsxs("details", { children: [_jsx("summary", { children: "Formatted preview" }), preview] });
    }
    return _jsx("div", { role: "region", "aria-label": "Formatierte Vorschau", children: preview });
}
