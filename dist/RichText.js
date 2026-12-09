import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// Web addresses are matched so their stars and underscores stay; "_" inside a word is no marker.
const INLINE = /(https?:\/\/\S+|\*\*[^*]+\*\*|`[^`]+`|\*[^*\s](?:[^*]*[^*\s])?\*|(?<![\p{L}\p{N}_])_[^_\s](?:[^_]*[^_\s])?_(?![\p{L}\p{N}_]))/u;
const BULLET = /^[-*] +(.*)$/;
const NUMBERED = /^\d+[.)] +(.*)$/;
/** Bold, italic and code of one line; everything else (also HTML and URLs) stays literal text. */
function inline(text) {
    return text.split(INLINE).map((part, index) => {
        if (index % 2 === 0 || part.startsWith("http"))
            return part;
        if (part.startsWith("**"))
            return _jsx("strong", { children: inline(part.slice(2, -2)) }, index);
        if (part.startsWith("`"))
            return _jsx("code", { children: part.slice(1, -1) }, index);
        return _jsx("em", { children: inline(part.slice(1, -1)) }, index);
    });
}
function blocks(text) {
    const result = [];
    for (const line of text.replace(/\r\n?/g, "\n").split("\n")) {
        const bullet = BULLET.exec(line);
        const numbered = NUMBERED.exec(line);
        const match = bullet ?? numbered;
        const kind = bullet ? "ul" : numbered ? "ol" : "p";
        const last = result[result.length - 1];
        if (!match && line.trim() === "") {
            result.push({ kind: "p", lines: [] }); // a blank line ends the block
            continue;
        }
        const content = match?.[1] ?? line;
        if (last && last.kind === kind && !(kind === "p" && last.lines.length === 0 && false))
            last.lines.push(content);
        else
            result.push({ kind, lines: [content] });
    }
    return result.filter((block) => block.lines.length > 0);
}
/**
 * Renders a small, safe Markdown subset as React elements (never as HTML, so nothing in the text can inject markup):
 * paragraphs (a single line break stays a line break), **bold**, *italic*, `code`, bullet and numbered lists.
 */
export function RichText({ text, className }) {
    return (_jsx("div", { className: ["rich-text", className ?? ""].filter(Boolean).join(" "), children: blocks(text).map((block, index) => {
            if (block.kind === "p") {
                return (_jsx("p", { children: block.lines.map((line, lineIndex) => (_jsxs("span", { children: [lineIndex > 0 ? _jsx("br", {}) : null, inline(line)] }, lineIndex))) }, index));
            }
            const List = block.kind;
            return (_jsx(List, { children: block.lines.map((line, lineIndex) => (_jsx("li", { children: inline(line) }, lineIndex))) }, index));
        }) }));
}
