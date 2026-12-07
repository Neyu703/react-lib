import { useEffect, useState } from "react";
import { GiphyAttribution } from "./GiphyPicker.js";
import { lookupGif } from "./giphy.js";

type GiphyReference = { id: string; apiKey: string };
const labels = {
  de: { alt: "Animiertes GIF von GIPHY", loading: "GIF wird geladen …", unavailable: "GIF nicht verfügbar.", source: "Quelle" },
  en: { alt: "Animated GIF from GIPHY", loading: "Loading GIF …", unavailable: "GIF unavailable.", source: "Source" },
};

/** Lädt das ausgesuchte GIF beim Anbieter und zeigt die zugehörige Quelle an. */
export function GiphyMessage({
  reference: { id, apiKey }, locale = "de",
}: { reference: GiphyReference; locale?: "de" | "en" }) {
  const [gif, setGif] = useState<Awaited<ReturnType<typeof lookupGif>>>();
  const text = labels[locale];

  useEffect(() => {
    const request = new AbortController();
    const timeout = setTimeout(() => {
      request.abort();
      setGif(null);
    }, 8000);
    void lookupGif({ id, apiKey }, request.signal)
      .then(
        (result) => { if (!request.signal.aborted) setGif(result); },
        () => { if (!request.signal.aborted) setGif(null); },
      )
      .finally(() => clearTimeout(timeout));
    return () => {
      request.abort();
      clearTimeout(timeout);
    };
  }, [id, apiKey]);

  return (
    <figure className="message-giphy">
      {gif ? (
        <img
          className="message-image"
          src={gif.previewUrl}
          alt={gif.title || text.alt}
          referrerPolicy="no-referrer"
          onError={() => setGif(null)}
        />
      ) : (
        <span>{gif === undefined ? text.loading : text.unavailable}</span>
      )}
      <figcaption className="message-giphy-credit">
        <GiphyAttribution />
        {gif && <span>{text.source}: {gif.attribution}</span>}
      </figcaption>
    </figure>
  );
}
