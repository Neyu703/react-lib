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
  de: { load: "Vorschau laden", loading: "Vorschau wird geladen …", unavailable: "Keine Vorschau verfügbar.", retry: "Erneut versuchen" },
  en: { load: "Load preview", loading: "Loading preview …", unavailable: "No preview available.", retry: "Try again" },
};

function defaultLink(url: string, title: string) {
  return <a href={url} target="_blank" rel="noopener noreferrer">{title}</a>;
}

/** Zeigt eine per Benutzeraktion geladene Linkvorschau an. Die App stellt den Abruf bereit.
 *  Schlägt der Abruf fehl, lässt er sich per Knopf wiederholen; eine Antwort gehört immer zu der Adresse, für die sie angefordert wurde. */
export function MessageLinkPreview({
  url, loadPreview, renderLink = defaultLink, locale = "de", buttonClassName,
}: Props) {
  const [loaded, setLoaded] = useState<{ url: string; preview?: LinkPreview | "loading" | null }>({ url: "" });
  const text = labels[locale];
  const preview = loaded.url === url ? loaded.preview : undefined;
  const buttonClass = buttonClassName ? `message-preview-button ${buttonClassName}` : "message-preview-button";

  function load() {
    const requested = url;
    const settle = (result: LinkPreview | null) =>
      setLoaded((current) => (current.url === requested ? { url: requested, preview: result } : current));
    setLoaded({ url: requested, preview: "loading" });
    void loadPreview(requested).then(settle, () => settle(null));
  }

  if (preview === undefined) {
    return (
      <button
        type="button"
        className={buttonClass}
        onClick={load}
      >
        {text.load}
      </button>
    );
  }
  if (preview === "loading") return <span role="status">{text.loading}</span>;
  if (preview === null) {
    return (
      <>
        <span role="status">{text.unavailable}</span>{" "}
        <button
          type="button"
          className={buttonClass}
          onClick={load}
        >
          {text.retry}
        </button>
      </>
    );
  }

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
