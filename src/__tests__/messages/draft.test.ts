import { afterEach, describe, expect, it, vi } from "vitest";
import {
  MAX_IMAGE_BYTES,
  MAX_MESSAGE_CHARS,
  MAX_RICH_TEXT_CHARS,
  fetchImage,
  prepareMessage,
  readImage,
  type DraftMedia,
} from "../../messages/draft.js";

const image: DraftMedia = {
  kind: "image",
  name: "a.png",
  attachment: { mime: "image/png", data: "AA==" },
};
const giphy: DraftMedia = {
  kind: "giphy",
  gif: { id: "abc", title: "T", thumbnailUrl: "", previewUrl: "", attribution: "GIPHY", pageUrl: "" },
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("prepareMessage", () => {
  it("returns neither message nor error for an empty draft", () => {
    expect(prepareMessage("  \n ")).toEqual({ message: null, error: null });
  });

  it("sends plain text without rich text", () => {
    expect(prepareMessage(" Hallo ").message).toEqual({ text: "Hallo" });
  });

  it("keeps the formatted source next to the plain text", () => {
    expect(prepareMessage("**Hallo**").message).toEqual({ text: "Hallo", rich_text: "**Hallo**" });
  });

  it("uses a placeholder text for media without words", () => {
    expect(prepareMessage("", image).message).toEqual({
      text: "[Bildanhang]",
      attachment: image.attachment,
    });
    expect(prepareMessage("", giphy).message).toEqual({ text: "[Online-GIF]", giphy_id: "abc" });
  });

  it("limits plain text, counting code points", () => {
    expect(prepareMessage("😀".repeat(MAX_MESSAGE_CHARS)).error).toBeNull();
    const long = "a".repeat(MAX_MESSAGE_CHARS + 1);
    expect(prepareMessage(long).error).toMatch(/Unformatierte.*500/);
    expect(prepareMessage(long, undefined, "en").error).toBe(
      "Plain text is limited to 500 characters.",
    );
  });

  it("shortens the fallback text of a long formatted message", () => {
    const { message } = prepareMessage(`**${"a".repeat(MAX_MESSAGE_CHARS + 1)}**`);
    expect(message?.text).toBe(`${"a".repeat(MAX_MESSAGE_CHARS - 1)}…`);
  });

  it("limits formatted text", () => {
    const long = "a".repeat(MAX_RICH_TEXT_CHARS + 1);
    expect(prepareMessage(long).error).toMatch(/Formatierte.*1000/);
    expect(prepareMessage(long, undefined, "en").error).toBe(
      "Formatted text is limited to 1000 characters.",
    );
  });
});

const png = (bytes: number, type = "image/png") =>
  new File([new Uint8Array(bytes)], "a.png", { type });

describe("readImage", () => {
  it("returns the base64 payload", async () => {
    await expect(readImage(png(1))).resolves.toEqual({ mime: "image/png", data: "AA==" });
  });

  it.each([
    [png(1, "image/svg+xml"), "de", "Wähle ein Bild"],
    [png(1, "text/plain"), "en", "Choose one non-empty"],
    [png(0), "en", "Choose one non-empty"],
    [png(0), "de", "zwischen 1 Byte"],
    [png(MAX_IMAGE_BYTES + 1), "en", "2 MiB or smaller"],
  ] as const)("rejects an unusable file (%#)", async (file, locale, error) => {
    await expect(readImage(file, locale)).rejects.toThrow(error);
  });

  it.each(["onerror", "onabort", "onload"] as const)(
    "reports a reader failing through %s",
    async (handler) => {
      vi.spyOn(FileReader.prototype, "readAsDataURL").mockImplementation(function (this: FileReader) {
        this[handler]?.call(this, new ProgressEvent("x") as ProgressEvent<FileReader>);
      });
      await expect(readImage(png(1))).rejects.toThrow("Die Bilddatei konnte nicht gelesen werden.");
      await expect(readImage(png(1), "en")).rejects.toThrow("The image could not be read.");
    },
  );
});

const serve = (response: Response) => {
  const fetch = vi.fn().mockResolvedValue(response);
  vi.stubGlobal("fetch", fetch);
  return fetch;
};
const body = (...chunks: number[]) =>
  new ReadableStream<Uint8Array>({
    start(controller) {
      chunks.forEach((size) => controller.enqueue(new Uint8Array(size)));
      controller.close();
    },
  });
const type = { "Content-Type": "image/png" };
const tooLong = { ...type, "Content-Length": String(MAX_IMAGE_BYTES + 1) };

describe("fetchImage", () => {
  it.each([
    "",
    "kein link",
    "http://example.org/a.png",
    "https://user@example.org/a.png",
    "https://:pw@example.org/a.png",
  ])("rejects the address %j without a request", async (address) => {
    const fetch = serve(new Response());
    await expect(fetchImage(address)).rejects.toThrow("HTTPS-Bildlink");
    await expect(fetchImage(address, "en")).rejects.toThrow("Enter an HTTPS image URL.");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("downloads without credentials and names the file after the path", async () => {
    const fetch = serve(new Response(body(2, 3), { headers: { "Content-Type": "IMAGE/PNG; q=1" } }));
    const file = await fetchImage(" https://example.org/dir/cat.png ");
    expect([file.name, file.type, file.size]).toEqual(["cat.png", "image/png", 5]);
    expect(fetch.mock.calls[0]?.[1]).toMatchObject({ credentials: "omit", redirect: "error" });
  });

  it.each([
    ["de", "Bild"],
    ["en", "Image"],
  ] as const)("falls back to a %s file name", async (locale, name) => {
    serve(new Response(body(1), { headers: type }));
    expect((await fetchImage("https://example.org/", locale)).name).toBe(name);
  });

  it.each([
    ["de", "per CORS"],
    ["en", "must allow CORS"],
  ] as const)("reports an unreachable image (%s)", async (locale, error) => {
    const load = () => expect(fetchImage("https://example.org/a", locale)).rejects.toThrow(error);
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    await load();
    serve(new Response("no", { status: 404 }));
    await load();
    serve(new Response(null));
    await load();
    const cut = new ReadableStream({ pull: (controller) => controller.error(new Error("cut")) });
    serve(new Response(cut, { headers: type }));
    await load();
  });

  it.each([
    ["de", "Der Link muss"],
    ["en", "The link must"],
  ] as const)("rejects other content types (%s)", async (locale, error) => {
    serve(new Response(body(1), { headers: { "Content-Type": "text/html" } }));
    await expect(fetchImage("https://example.org/a", locale)).rejects.toThrow(error);
    serve(new Response(body(1)));
    await expect(fetchImage("https://example.org/a", locale)).rejects.toThrow(error);
  });

  it.each([
    ["de", "höchstens 2 MiB"],
    ["en", "2 MiB or smaller"],
  ] as const)("rejects too large images (%s)", async (locale, error) => {
    serve(new Response(body(1), { headers: tooLong }));
    await expect(fetchImage("https://example.org/a", locale)).rejects.toThrow(error);
    serve(new Response(body(MAX_IMAGE_BYTES, 1), { headers: type }));
    await expect(fetchImage("https://example.org/a", locale)).rejects.toThrow(error);
  });

  it("reports the real reason when the stream cannot be cancelled", async () => {
    const cancel = () => Promise.reject(new Error("no"));
    serve(new Response(new ReadableStream({ cancel })));
    await expect(fetchImage("https://example.org/a")).rejects.toThrow("Der Link muss");
    serve(new Response(new ReadableStream({ cancel }), { headers: tooLong }));
    await expect(fetchImage("https://example.org/a")).rejects.toThrow("höchstens");
    const oversized = new ReadableStream({
      start: (controller) => controller.enqueue(new Uint8Array(MAX_IMAGE_BYTES + 1)),
      cancel,
    });
    serve(new Response(oversized, { headers: type }));
    await expect(fetchImage("https://example.org/a")).rejects.toThrow("höchstens");
  });
});
