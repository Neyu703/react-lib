const webAddress = /(?<![\p{L}\p{N}:./])https?:\/\/[^\s<>"“”]+/giu;
const inlineFormat = new RegExp(
  webAddress.source + String.raw`|(?<!\*)(\*{1,3})([^*\r\n]+)\1(?!\*)`,
  "giu",
);
const brackets = [["(", ")"], ["[", "]"]] as const;

export const LIST_ITEM = /^- (?=\S)/;

type Emphasis = "bold" | "italic" | "bold-italic";
type InlinePart = { text: string; emphasis?: Emphasis };
const EMPHASIS_OF_MARKER: Record<string, Emphasis> = { "*": "italic", "**": "bold", "***": "bold-italic" };

/** Trennt die unterstützte Textformatierung von Klartext und erhält Sterne in Webadressen. */
export function messageInlineParts(text: string): InlinePart[] {
  const parts: InlinePart[] = [];
  let cursor = 0;
  for (const match of text.matchAll(inlineFormat)) {
    const [range, marker, content] = match;
    if (!range || !marker || content === undefined) continue;
    parts.push({ text: text.slice(cursor, match.index) });
    parts.push({ text: content, emphasis: EMPHASIS_OF_MARKER[marker] });
    cursor = match.index + range.length;
  }
  parts.push({ text: text.slice(cursor) });
  return parts;
}

/** Entfernt die Formatierung für Clients, die nur Klartext anzeigen. */
export function messagePlainText(text: string): string {
  return text.split(/\r\n|\r|\n/).map((line) => {
    const bullet = line.replace(LIST_ITEM, "• ");
    return messageInlineParts(bullet).map((part) => part.text).join("");
  }).join("\n");
}

function linkTarget(text: string): { href: string; label: string } | null {
  let candidate = text.replace(/[.,!?;:'’]+$/u, "");
  for (const [opening, closing] of brackets) {
    while (
      candidate.endsWith(closing) &&
      candidate.split(closing).length > candidate.split(opening).length
    ) {
      candidate = candidate.slice(0, -1);
    }
  }
  try {
    const url = new URL(candidate);
    return url.username || url.password || candidate.includes("\\")
      ? null
      : { href: url.href, label: candidate };
  } catch {
    return null;
  }
}

export function* messageLinks(text: string) {
  for (const match of text.matchAll(webAddress)) {
    const link = linkTarget(match[0]);
    if (link) yield { ...link, index: match.index };
  }
}

/** Wählt die erste HTTPS-Adresse für eine Vorschau am Standardport. */
export function firstPreviewLink(text: string): string | undefined {
  for (const link of messageLinks(text)) {
    const address = new URL(link.href);
    if (address.protocol === "https:" && !address.port) return link.href;
  }
  return undefined;
}

type Run = { text: string; bold: boolean; italic: boolean };

/** Die Textstücke einer Editor-Zeile mit ihrer Auszeichnung: `<b>`/`<strong>` ist fett, `<i>`/`<em>` kursiv, beides lässt sich verschachteln. */
function inlineRuns(node: Node, bold = false, italic = false): Run[] {
  if (node instanceof Text) return [{ text: node.data.replace(/\u00a0/g, " ").replace(/\u200b/g, ""), bold, italic }];
  if (!(node instanceof Element)) return [];
  if (node.tagName === "BR") return [{ text: "\n", bold, italic }];
  const nextBold = bold || ["B", "STRONG"].includes(node.tagName);
  const nextItalic = italic || ["I", "EM"].includes(node.tagName);
  return Array.from(node.childNodes).flatMap((child) => inlineRuns(child, nextBold, nextItalic));
}

/** Setzt die Marker je Zeile und je Stück um den Text ohne Randleerzeichen: fett `**`, kursiv `*`, beides `***`. */
function markedText(runs: Run[]): string {
  return runs
    .map(({ text, bold, italic }) => {
      const marker = bold ? (italic ? "***" : "**") : italic ? "*" : "";
      return text
        .split("\n")
        .map((line) => {
          const core = line.trim();
          if (!marker || !core) return line;
          const start = line.indexOf(core);
          return `${line.slice(0, start)}${marker}${core}${marker}${line.slice(start + core.length)}`;
        })
        .join("\n");
    })
    .join("");
}

function blockLines(element: Element): string[] {
  const text = markedText(inlineRuns(element));
  return (text.endsWith("\n") ? text.slice(0, -1) : text).split("\n");
}

/** Der gesendete Text des Editors: Zeilen aus Blöcken und Umbrüchen, Aufzählungspunkte als „- “, Fett, Kursiv und beides als `**`, `*` und `***`. */
export function editorText(root: Node): string {
  const lines: string[] = [];
  let run: Run[] = [];
  const flush = () => {
    const text = markedText(run);
    if (text !== "") lines.push(...text.split("\n"));
    run = [];
  };
  for (const child of Array.from(root.childNodes)) {
    if (child instanceof Element && ["UL", "OL"].includes(child.tagName)) {
      flush();
      for (const item of Array.from(child.children)) lines.push(`- ${blockLines(item).join(" ")}`);
    } else if (child instanceof Element && ["DIV", "P"].includes(child.tagName)) {
      flush();
      lines.push(...blockLines(child));
    } else {
      run.push(...inlineRuns(child));
    }
  }
  flush();
  return lines.join("\n");
}
