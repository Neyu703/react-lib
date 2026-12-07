import type { GiphyGif } from "./giphy.js";
import { messagePlainText } from "./text.js";

type MessageLocale = "de" | "en";

export const MAX_MESSAGE_CHARS = 500;
export const MAX_RICH_TEXT_CHARS = 1000;
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

const IMAGE_TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp"] as const;
export const ACCEPTED_IMAGES = IMAGE_TYPES.join(",");

export interface ImageAttachment {
  mime: (typeof IMAGE_TYPES)[number];
  data: string;
}

export interface MessageContent {
  text: string;
  rich_text?: string;
  attachment?: ImageAttachment;
  giphy_id?: string;
}

export type DraftMedia =
  | { kind: "image"; attachment: ImageAttachment; name: string }
  | { kind: "giphy"; gif: GiphyGif };

export function prepareMessage(draft: string, media?: DraftMedia, locale: MessageLocale = "de") {
  const richText = draft.trim();
  const plainText = messagePlainText(richText).trim();
  const formatted = richText !== plainText;
  const plainChars = Array.from(plainText);

  if (Array.from(richText).length > MAX_RICH_TEXT_CHARS) {
    return { message: null, error: locale === "en"
      ? `Formatted text is limited to ${MAX_RICH_TEXT_CHARS} characters.`
      : `Formatierte Nachrichten dürfen bis zu ${MAX_RICH_TEXT_CHARS} Zeichen lang sein.` };
  }
  if (!formatted && plainChars.length > MAX_MESSAGE_CHARS) {
    return { message: null, error: locale === "en"
      ? `Plain text is limited to ${MAX_MESSAGE_CHARS} characters.`
      : `Unformatierte Nachrichten dürfen bis zu ${MAX_MESSAGE_CHARS} Zeichen lang sein.` };
  }
  if (plainText === "" && media === undefined) {
    return { message: null, error: null };
  }

  const message: MessageContent = {
    text: plainChars.length > MAX_MESSAGE_CHARS
      ? `${plainChars.slice(0, MAX_MESSAGE_CHARS - 1).join("")}…`
      : plainText || (media?.kind === "giphy" ? "[Online-GIF]" : "[Bildanhang]"),
  };
  if (formatted) message.rich_text = richText;
  if (media?.kind === "image") message.attachment = media.attachment;
  if (media?.kind === "giphy") message.giphy_id = media.gif.id;
  return { message, error: null };
}

export async function readImage(file: File, locale: MessageLocale = "de"): Promise<ImageAttachment> {
  const mime = IMAGE_TYPES.find((type) => type === file.type);
  if (mime === undefined || (locale === "en" && file.size === 0)) {
    throw new Error(locale === "en"
      ? "Choose one non-empty PNG, JPEG, GIF or WebP image."
      : "Wähle ein Bild im Format PNG, JPEG, GIF oder WebP.");
  }
  if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
    throw new Error(locale === "en"
      ? "The image must be 2 MiB or smaller."
      : "Das Bild muss zwischen 1 Byte und 2 MiB groß sein.");
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    const unreadable = new Error(locale === "en" ? "The image could not be read." : "Die Bilddatei konnte nicht gelesen werden.");
    reader.onerror = () => reject(unreadable);
    reader.onabort = () => reject(unreadable);
    reader.onload = () => {
      const dataUrl = reader.result;
      if (typeof dataUrl !== "string") {
        reject(unreadable);
        return;
      }
      resolve({ mime, data: dataUrl.slice(dataUrl.indexOf(",") + 1) });
    };
    reader.readAsDataURL(file);
  });
}

export async function fetchImage(address: string, locale: MessageLocale = "de"): Promise<File> {
  const invalidUrl = locale === "en" ? "Enter an HTTPS image URL." : "Gib einen vollständigen HTTPS-Bildlink ohne Zugangsdaten ein.";
  let url: URL;
  try {
    url = new URL(address.trim());
  } catch {
    throw new Error(invalidUrl);
  }
  if (url.protocol !== "https:" || url.username || url.password) throw new Error(invalidUrl);

  const unreachable = locale === "en"
    ? "The image could not be loaded. The website must allow CORS."
    : "Das Bild konnte nicht geladen werden. Die Website muss den Abruf per CORS erlauben.";
  const response = await fetch(url, {
    mode: "cors",
    credentials: "omit",
    redirect: "error",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(10_000),
  }).catch(() => { throw new Error(unreachable); });
  if (!response.ok || !response.body) throw new Error(unreachable);

  const mime = response.headers.get("Content-Type")?.split(";")[0]?.trim().toLowerCase();
  if (!IMAGE_TYPES.some((type) => type === mime)) {
    void response.body.cancel().catch(() => undefined);
    throw new Error(locale === "en"
      ? "The link must point to a PNG, JPEG, GIF or WebP image."
      : "Der Link muss zu einem PNG-, JPEG-, GIF- oder WebP-Bild führen.");
  }

  const tooLarge = locale === "en" ? "The image must be 2 MiB or smaller." : "Das Bild darf höchstens 2 MiB groß sein.";
  if (Number(response.headers.get("Content-Length")) > MAX_IMAGE_BYTES) {
    void response.body.cancel().catch(() => undefined);
    throw new Error(tooLarge);
  }

  const reader = response.body.getReader();
  const chunks: BlobPart[] = [];
  let bytes = 0;
  try {
    while (true) {
      const result = await reader.read().catch(() => { throw new Error(unreachable); });
      if (result.done) break;
      bytes += result.value.byteLength;
      if (bytes > MAX_IMAGE_BYTES) throw new Error(tooLarge);
      chunks.push(result.value.slice());
    }
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }

  return new File(chunks, url.pathname.split("/").at(-1) || (locale === "en" ? "Image" : "Bild"), { type: mime });
}
