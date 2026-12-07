import { useState } from "react";
import type { MessageLinkRenderer } from "./MessageText.js";

export interface LinkPreview {
  title: string;
  description: string;
  thumbnail: string;
}

interface Props {
  url: string;
  loadPreview: (url: string) => Promise<LinkPreview | null>;
  renderLink?: MessageLinkRenderer;
  locale?: "de" | "en";
  buttonClassName?: string;
}

const labels = {
  de: { load: "Vorschau laden", loading: "Vorschau wird geladen …", unavailable: "Keine Vorschau verfügbar." },
  en: { load: "Load preview", loading: "Loading preview …", unavailable: "No preview available." },
};

function defaultLink(url: string, title: string) {
  return <a href={url} target="_blank" rel="noopener noreferrer">{title}</a>;
}

/** Zeigt eine per Benutzeraktion geladene Linkvorschau an. Die App stellt den Abruf bereit. */
export function MessageLinkPreview({
  url, loadPreview, renderLink = defaultLink, locale = "de", buttonClassName,
}: Props) {
  const [preview, setPreview] = useState<LinkPreview | "loading" | null>();
  const text = labels[locale];

  function load() {
    setPreview("loading");
    void loadPreview(url).then(setPreview, () => setPreview(null));
  }

  if (preview === undefined) {
    return (
      <button
        type="button"
        className={buttonClassName ? `message-preview-button ${buttonClassName}` : "message-preview-button"}
        onClick={load}
      >
        {text.load}
      </button>
    );
  }
  if (preview === "loading") return <span role="status">{text.loading}</span>;
  if (preview === null) return <span role="status">{text.unavailable}</span>;

  const host = new URL(url).hostname;
  return (
    <figure className="message-link-preview">
      {preview.thumbnail && <img src={preview.thumbnail} alt="" />}
      <figcaption>
        {renderLink(url, preview.title || host)}
        {preview.title && <small>{host}</small>}
        {preview.description && <span>{preview.description}</span>}
      </figcaption>
    </figure>
  );
}
