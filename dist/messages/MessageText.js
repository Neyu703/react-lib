import { Fragment as _Fragment, jsx as _jsx } from "react/jsx-runtime";
import { Fragment } from "react";
import { LIST_ITEM, messageInlineParts, messageLinks } from "./text.js";
function renderLinks(text, renderLink) {
    if (!renderLink)
        return text;
    const elements = [];
    let cursor = 0;
    for (const link of messageLinks(text)) {
        elements.push(text.slice(cursor, link.index));
        elements.push(_jsx(Fragment, { children: renderLink(link.href, link.label) }, link.index));
        cursor = link.index + link.label.length;
    }
    elements.push(text.slice(cursor));
    return elements;
}
function renderInline(text, renderLink) {
    return messageInlineParts(text).map(({ text, emphasis }, index) => {
        const content = renderLinks(text, renderLink);
        if (emphasis === "bold")
            return _jsx("strong", { children: content }, index);
        if (emphasis === "bold-italic")
            return _jsx("strong", { children: _jsx("em", { children: content }) }, index);
        if (emphasis === "italic")
            return _jsx("em", { children: content }, index);
        return _jsx(Fragment, { children: content }, index);
    });
}
/** Zeigt den Nachrichten-Klartext oder die freigegebene kleine Markdown-Teilmenge an. */
export function MessageText({ text, formatted, renderLink, className }) {
    if (!formatted) {
        return _jsx("span", { className: className ? `message-text ${className}` : "message-text", children: renderLinks(text, renderLink) });
    }
    const blocks = [];
    for (const line of text.split(/\r\n|\r|\n/)) {
        const list = LIST_ITEM.test(line);
        const previous = blocks.at(-1);
        if (previous?.list === list)
            previous.lines.push(line);
        else
            blocks.push({ list, lines: [line] });
    }
    const rendered = blocks.map(({ list, lines }, index) => list ? (_jsx("ul", { className: "message-list", children: lines.map((line, lineIndex) => (_jsx("li", { children: renderInline(line.slice(2), renderLink) }, lineIndex))) }, index)) : (_jsx("span", { className: "message-text", children: renderInline(lines.join("\n"), renderLink) }, index)));
    return className ? _jsx("div", { className: className, children: rendered }) : _jsx(_Fragment, { children: rendered });
}
