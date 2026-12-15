import { Fragment, type ReactNode } from "react";
import { LIST_ITEM, messageInlineParts, messageLinks } from "./text.js";

export type MessageLinkRenderer = (url: string, label: string) => ReactNode;

interface Props {
  text: string;
  formatted?: boolean;
  renderLink?: MessageLinkRenderer;
  className?: string;
}

function renderLinks(text: string, renderLink?: MessageLinkRenderer): ReactNode {
  if (!renderLink) return text;
  const elements: ReactNode[] = [];
  let cursor = 0;
  for (const link of messageLinks(text)) {
    elements.push(text.slice(cursor, link.index));
    elements.push(<Fragment key={link.index}>{renderLink(link.href, link.label)}</Fragment>);
    cursor = link.index + link.label.length;
  }
  elements.push(text.slice(cursor));
  return elements;
}

function renderInline(text: string, renderLink?: MessageLinkRenderer) {
  return messageInlineParts(text).map(({ text, emphasis }, index) => {
    const content = renderLinks(text, renderLink);
    if (emphasis === "bold") return <strong key={index}>{content}</strong>;
    if (emphasis === "bold-italic") return <strong key={index}><em>{content}</em></strong>;
    if (emphasis === "italic") return <em key={index}>{content}</em>;
    return <Fragment key={index}>{content}</Fragment>;
  });
}

/** Zeigt den Nachrichten-Klartext oder die freigegebene kleine Markdown-Teilmenge an. */
export function MessageText({ text, formatted, renderLink, className }: Props) {
  if (!formatted) {
    return <span className={className ? `message-text ${className}` : "message-text"}>{renderLinks(text, renderLink)}</span>;
  }

  const blocks: { list: boolean; lines: string[] }[] = [];
  for (const line of text.split(/\r\n|\r|\n/)) {
    const list = LIST_ITEM.test(line);
    const previous = blocks.at(-1);
    if (previous?.list === list) previous.lines.push(line);
    else blocks.push({ list, lines: [line] });
  }
  const rendered = blocks.map(({ list, lines }, index) =>
    list ? (
      <ul className="message-list" key={index}>
        {lines.map((line, lineIndex) => (
          <li key={lineIndex}>{renderInline(line.slice(2), renderLink)}</li>
        ))}
      </ul>
    ) : (
      <span className="message-text" key={index}>
        {renderInline(lines.join("\n"), renderLink)}
      </span>
    ),
  );
  return className ? <div className={className}>{rendered}</div> : <>{rendered}</>;
}
