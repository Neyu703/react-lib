import type { ReactNode } from "react";

export type RichTextProps = {
  /** Text in a small Markdown subset: **bold**, *italic* or _italic_, `code`, lists ("- " or "1. "), line breaks. */
  text: string;
  className?: string;
};

// Web addresses are matched so their stars and underscores stay; "_" inside a word is no marker.
const INLINE = /(https?:\/\/\S+|\*\*[^*]+\*\*|`[^`]+`|\*[^*\s](?:[^*]*[^*\s])?\*|(?<![\p{L}\p{N}_])_[^_\s](?:[^_]*[^_\s])?_(?![\p{L}\p{N}_]))/u;
const BULLET = /^[-*] +(.*)$/;
const NUMBERED = /^\d+[.)] +(.*)$/;

/** Bold, italic and code of one line; everything else (also HTML and URLs) stays literal text. */
function inline(text: string): ReactNode[] {
  return text.split(INLINE).map((part, index) => {
    if (index % 2 === 0 || part.startsWith("http")) return part;
    if (part.startsWith("**")) return <strong key={index}>{inline(part.slice(2, -2))}</strong>;
    if (part.startsWith("`")) return <code key={index}>{part.slice(1, -1)}</code>;
    return <em key={index}>{inline(part.slice(1, -1))}</em>;
  });
}

type Block = { kind: "p" | "ul" | "ol"; lines: string[] };

function blocks(text: string): Block[] {
  const result: Block[] = [];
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
    if (last && last.kind === kind && !(kind === "p" && last.lines.length === 0 && false)) last.lines.push(content);
    else result.push({ kind, lines: [content] });
  }
  return result.filter((block) => block.lines.length > 0);
}

/**
 * Renders a small, safe Markdown subset as React elements (never as HTML, so nothing in the text can inject markup):
 * paragraphs (a single line break stays a line break), **bold**, *italic*, `code`, bullet and numbered lists.
 */
export function RichText({ text, className }: RichTextProps) {
  return (
    <div className={["rich-text", className ?? ""].filter(Boolean).join(" ")}>
      {blocks(text).map((block, index) => {
        if (block.kind === "p") {
          return (
            <p key={index}>
              {block.lines.map((line, lineIndex) => (
                <span key={lineIndex}>
                  {lineIndex > 0 ? <br /> : null}
                  {inline(line)}
                </span>
              ))}
            </p>
          );
        }
        const List = block.kind;
        return (
          <List key={index}>
            {block.lines.map((line, lineIndex) => (
              <li key={lineIndex}>{inline(line)}</li>
            ))}
          </List>
        );
      })}
    </div>
  );
}
