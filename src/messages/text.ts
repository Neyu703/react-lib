const webAddress = /(?<![\p{L}\p{N}:./])https?:\/\/[^\s<>"“”]+/giu;
const inlineFormat = new RegExp(
  webAddress.source + String.raw`|(?<!\*)(\*{1,2})([^*\r\n]+)\1(?!\*)`,
  "giu",
);
const brackets = [["(", ")"], ["[", "]"]] as const;

export const LIST_ITEM = /^- (?=\S)/;

type InlinePart = { text: string; emphasis?: "bold" | "italic" };

/** Trennt die unterstützte Textformatierung von Klartext und erhält Sterne in Webadressen. */
export function messageInlineParts(text: string): InlinePart[] {
  const parts: InlinePart[] = [];
  let cursor = 0;
  for (const match of text.matchAll(inlineFormat)) {
    const [range, marker, content] = match;
    if (!range || !marker || content === undefined) continue;
    parts.push({ text: text.slice(cursor, match.index) });
    parts.push({ text: content, emphasis: marker === "**" ? "bold" : "italic" });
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
