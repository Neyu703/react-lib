import { MessageText } from "./MessageText.js";

export function MessagePreview({ text, locale = "de" }: { text: string; locale?: "de" | "en" }) {
  const preview = <MessageText text={text} formatted className="message-composer__formatted" />;
  if (locale === "en") {
    return <details><summary>Formatted preview</summary>{preview}</details>;
  }
  return <div role="region" aria-label="Formatierte Vorschau">{preview}</div>;
}
