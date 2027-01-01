import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useState } from "react";
import { Button } from "../../web/buttons/Button.js";
import { InfoTip } from "../../web/overlays/InfoTip.js";
import { Switch } from "../../web/inputs/Switch.js";
import { DialogFrame, Modal } from "../dialogs/index.js";
import { reactLibHandlers } from "../../core/host.js";
/** `{tab|Label}` in an entry text. */
export const TAB_LINK = /\{(\w+)\|([^}]+)\}/g;
/** Entry text: {tab|Label} becomes a link that opens that tab. */
function ChangelogText({ text, onTab }) {
    const parts = [];
    let last = 0;
    for (const match of text.matchAll(TAB_LINK)) {
        parts.push(text.slice(last, match.index));
        const tab = match[1];
        parts.push(_jsx("a", { href: "#", className: "tab-link", "data-tab": tab, onClick: (event) => {
                event.preventDefault();
                onTab(tab);
            }, children: match[2] }, match.index));
        last = match.index + match[0].length;
    }
    parts.push(text.slice(last));
    return _jsx(_Fragment, { children: parts });
}
/** Stable hue (0-359) per area name, so the same area always gets the same chip colour. */
export function areaHue(name) {
    let hash = 0;
    for (const char of name)
        hash = (hash * 31 + char.charCodeAt(0)) % 360;
    return hash;
}
/** Entry body: lines starting with "- " become a bullet list, other lines stay paragraphs. */
function ChangelogBody({ text, onTab }) {
    const blocks = [];
    text
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .forEach((line) => {
        const bullets = line.startsWith("- ");
        const last = blocks[blocks.length - 1];
        const content = bullets ? line.slice(2) : line;
        if (last && last.bullets && bullets)
            last.lines.push(content);
        else
            blocks.push({ bullets, lines: [content] });
    });
    return (_jsx(_Fragment, { children: blocks.map((block, index) => block.bullets ? (_jsx("ul", { children: block.lines.map((line, at) => (_jsx("li", { children: _jsx(ChangelogText, { text: line, onTab: onTab }) }, at))) }, index)) : (_jsx("p", { children: _jsx(ChangelogText, { text: block.lines[0], onTab: onTab }) }, index))) }));
}
function ChangelogCard({ entry, onTab }) {
    return (_jsxs("article", { className: "changelog-card", children: [_jsxs("header", { children: [_jsx("span", { className: "changelog-area", style: { "--area-hue": areaHue(entry.group) }, children: entry.group }), entry.title ? _jsx("h3", { children: entry.title }) : null] }), _jsx(ChangelogBody, { text: entry.text, onTab: onTab })] }));
}
export function ChangelogDialog({ data, onClose, }) {
    const [hidden, setHidden] = useState(data.hidden);
    const days = [];
    data.entries.forEach((entry) => {
        const last = days[days.length - 1];
        if (last && last.date === entry.date)
            last.entries.push(entry);
        else
            days.push({ date: entry.date, entries: [entry] });
    });
    // a real attribute, set before the dialog opens, so that the InfoTip in the title does not get the first focus
    const initialFocus = useCallback((button) => button?.setAttribute("autofocus", ""), []);
    const openTab = (tab) => {
        onClose(hidden);
        reactLibHandlers().openTab(tab);
    };
    return (_jsx(Modal, { id: "changelog-dialog", windowTitle: "Neuigkeiten", open: true, labelledBy: "changelog-title", onClose: () => onClose(hidden), children: _jsx(DialogFrame, { id: "changelog-form", titleId: "changelog-title", title: _jsxs(_Fragment, { children: ["Feature-Log", " ", _jsx(InfoTip, { children: "Alle Funktionen des Planners, neueste zuerst. Du findest sie jederzeit \u00FCber \u201EFeature-Log\u201C oben rechts." })] }), onSubmit: (event) => {
                event.preventDefault();
                onClose(hidden);
            }, actionsClassName: "changelog-actions", actions: _jsxs(_Fragment, { children: [_jsx(Switch, { id: "changelog-hide", checked: hidden, onChange: setHidden, children: "Nicht nochmal anzeigen" }), _jsx(Button, { ref: initialFocus, type: "submit", variant: "primary", children: "Schlie\u00DFen" })] }), children: _jsx("div", { id: "changelog-entries", children: days.map((day, index) => (_jsxs("details", { className: "changelog-day", open: index === 0, children: [_jsxs("summary", { children: [_jsx("span", { className: "changelog-date", children: day.date }), _jsx("span", { className: "changelog-count", children: day.entries.length })] }), day.entries.map((entry, at) => (_jsx(ChangelogCard, { entry: entry, onTab: openTab }, at)))] }, day.date + index))) }) }) }));
}
