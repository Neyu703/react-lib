export const MAX_GIPHY_QUERY_CHARS = 50;
const MAX_RESULTS = 12;
const GIF_ID = /^[a-zA-Z0-9]{1,64}$/;

export function validGiphyKey(key: unknown): key is string {
  return typeof key === "string" && /^[a-zA-Z0-9]{1,128}$/.test(key);
}

export interface GiphyGif {
  id: string;
  title: string;
  thumbnailUrl: string;
  previewUrl: string;
  attribution: string;
  pageUrl: string;
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;
}

function mediaUrl(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && /^media[0-9]*\.giphy\.com$/.test(url.hostname)
        && !url.port && !url.username && !url.password) {
      return value;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function parseGif(value: unknown, detail = false): GiphyGif | undefined {
  const gif = asRecord(value);
  if (typeof gif?.id !== "string" || !GIF_ID.test(gif.id)) return undefined;

  const images = asRecord(gif.images);
  const small = asRecord(images?.fixed_height_small);
  const smallUrl = mediaUrl(small?.webp) ?? mediaUrl(small?.url);
  const still = mediaUrl(asRecord(images?.fixed_height_small_still)?.url);
  const preview = asRecord(images?.fixed_height);
  const searchImage = mediaUrl(preview?.webp) ?? mediaUrl(preview?.url)
    ?? smallUrl ?? mediaUrl(asRecord(images?.fixed_width_small)?.url) ?? still;
  const previewUrl = detail
    ? mediaUrl(asRecord(images?.fixed_width)?.url) ?? mediaUrl(asRecord(images?.downsized)?.url)
      ?? mediaUrl(asRecord(images?.original)?.url) ?? searchImage
    : searchImage;
  if (!previewUrl) return undefined;

  return {
    id: gif.id,
    title: nonEmptyText(gif.title) ?? (detail ? "" : "GIF"),
    thumbnailUrl: still ?? smallUrl ?? previewUrl,
    previewUrl,
    attribution: nonEmptyText(asRecord(gif.user)?.display_name) ?? nonEmptyText(gif.username)
      ?? nonEmptyText(gif.source_tld) ?? "GIPHY",
    pageUrl: `https://giphy.com/gifs/${gif.id}`,
  };
}

function nonEmptyText(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

async function requestGiphy(
  address: string, params: URLSearchParams, signal: AbortSignal,
): Promise<unknown> {
  const url = new URL(`https://api.giphy.com/v1/gifs/${address}`);
  url.search = params.toString();
  const response = await fetch(url, {
    mode: "cors",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]),
  });
  if (!response.ok) throw new Error("GIPHY ist gerade nicht erreichbar.");
  return response.json();
}

export async function searchGiphy(key: string, query: string | null, signal: AbortSignal): Promise<GiphyGif[]> {
  const params = new URLSearchParams({ api_key: key, rating: "g", limit: String(MAX_RESULTS) });
  if (query !== null) {
    params.set("q", Array.from(query).slice(0, MAX_GIPHY_QUERY_CHARS).join(""));
    params.set("lang", "de");
  }
  const body = await requestGiphy(query === null ? "trending" : "search", params, signal);
  const data = asRecord(body)?.data;
  if (!Array.isArray(data)) throw new Error("GIPHY hat keine gültigen Suchergebnisse geliefert.");

  const gifs = new Map<string, GiphyGif>();
  for (const result of data.slice(0, MAX_RESULTS)) {
    const gif = parseGif(result);
    if (gif && !gifs.has(gif.id)) gifs.set(gif.id, gif);
  }
  return [...gifs.values()];
}

export async function lookupGif(
  { id, apiKey }: { id: string; apiKey: string },
  signal: AbortSignal,
): Promise<GiphyGif | null> {
  if (!GIF_ID.test(id) || !validGiphyKey(apiKey)) return null;
  try {
    const body = await requestGiphy(id, new URLSearchParams({ api_key: apiKey, rating: "g" }), signal);
    const gif = parseGif(asRecord(body)?.data, true);
    return gif?.id === id ? gif : null;
  } catch {
    return null;
  }
}
