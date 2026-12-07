import { afterEach, describe, expect, it, vi } from "vitest";
import { lookupGif, searchGiphy, validGiphyKey } from "../../messages/giphy.js";

const media = (name: string) => `https://media1.giphy.com/media/${name}`;
const serve = (data: unknown, status = 200) => {
  const fetch = vi
    .fn<(url: URL, init: RequestInit) => Promise<Response>>()
    .mockImplementation(async () => new Response(JSON.stringify(data), { status }));
  vi.stubGlobal("fetch", fetch);
  return fetch;
};
const signal = () => new AbortController().signal;

afterEach(() => vi.unstubAllGlobals());

describe("validGiphyKey", () => {
  it("accepts only short alphanumeric strings", () => {
    expect(validGiphyKey("Key123")).toBe(true);
    for (const key of ["", "a-b", "a".repeat(129), 5, undefined]) {
      expect(validGiphyKey(key)).toBe(false);
    }
  });
});

describe("searchGiphy", () => {
  it("asks for trending GIFs without a query and searches in German with one", async () => {
    const fetch = serve({ data: [] });
    await searchGiphy("key", null, signal());
    expect(fetch.mock.calls[0]?.[0].href).toBe(
      "https://api.giphy.com/v1/gifs/trending?api_key=key&rating=g&limit=12",
    );
    await searchGiphy("key", "a".repeat(60), signal());
    const url = fetch.mock.calls[1]?.[0];
    expect(url?.pathname).toBe("/v1/gifs/search");
    expect(url?.searchParams.get("q")).toBe("a".repeat(50));
    expect(url?.searchParams.get("lang")).toBe("de");
  });

  it("maps results and drops unusable and duplicate ones", async () => {
    const full = {
      id: "full",
      title: " Katze ",
      user: { display_name: "Ada" },
      images: {
        fixed_height: { webp: media("big.webp") },
        fixed_height_small_still: { url: media("still.gif") },
      },
    };
    const plain = {
      id: "plain",
      title: "  ",
      username: "bob",
      images: { fixed_height_small: { url: media("s.gif") } },
    };
    const tld = {
      id: "tld",
      source_tld: "example.org",
      images: { fixed_width_small: { url: media("w.gif") } },
    };
    const bare = { id: "bare", images: { fixed_height_small_still: { url: media("only.gif") } } };
    const unusable = [null, [], { id: 5 }, { id: "no spaces" }, { id: "nourl" }];
    serve({ data: [full, full, plain, tld, bare, ...unusable] });

    await expect(searchGiphy("key", "x", signal())).resolves.toEqual([
      {
        id: "full",
        title: "Katze",
        attribution: "Ada",
        previewUrl: media("big.webp"),
        thumbnailUrl: media("still.gif"),
        pageUrl: "https://giphy.com/gifs/full",
      },
      expect.objectContaining({ id: "plain", title: "GIF", attribution: "bob", thumbnailUrl: media("s.gif") }),
      expect.objectContaining({ id: "tld", attribution: "example.org", thumbnailUrl: media("w.gif") }),
      expect.objectContaining({ id: "bare", attribution: "GIPHY", previewUrl: media("only.gif") }),
    ]);
  });

  it("returns at most 12 GIFs", async () => {
    const images = { fixed_height: { url: media("a") } };
    serve({ data: Array.from({ length: 20 }, (_, index) => ({ id: `g${index}`, images })) });
    await expect(searchGiphy("key", null, signal())).resolves.toHaveLength(12);
  });

  it.each([
    "http://media.giphy.com/a",
    "https://evil.example/a",
    "https://media.giphy.com.evil.example/a",
    "https://media.giphy.com:8443/a",
    "https://user@media.giphy.com/a",
    "https://:pw@media.giphy.com/a",
    "no url",
  ])("refuses the media address %s", async (url) => {
    serve({ data: [{ id: "a", images: { fixed_height: { url } } }] });
    await expect(searchGiphy("key", null, signal())).resolves.toEqual([]);
  });

  it("fails on an error status and on a body without a result list", async () => {
    serve({}, 500);
    await expect(searchGiphy("key", null, signal())).rejects.toThrow("nicht erreichbar");
    serve({ data: {} });
    await expect(searchGiphy("key", null, signal())).rejects.toThrow("keine gültigen Suchergebnisse");
  });
});

describe("lookupGif", () => {
  const reference = { id: "abc", apiKey: "key" };

  it.each(["fixed_width", "downsized", "original", "fixed_height"])(
    "takes the detail image from %s",
    async (name) => {
      serve({ data: { id: "abc", images: { [name]: { url: media(name) } } } });
      await expect(lookupGif(reference, signal())).resolves.toMatchObject({
        title: "",
        previewUrl: media(name),
      });
    },
  );

  it("does not request an invalid id or key", async () => {
    const fetch = serve({});
    await expect(lookupGif({ id: "../x", apiKey: "key" }, signal())).resolves.toBeNull();
    await expect(lookupGif({ id: "abc", apiKey: "" }, signal())).resolves.toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("returns null for a foreign, unusable or failed answer", async () => {
    serve({ data: { id: "other", images: { original: { url: media("a") } } } });
    await expect(lookupGif(reference, signal())).resolves.toBeNull();
    serve({ data: null });
    await expect(lookupGif(reference, signal())).resolves.toBeNull();
    serve({}, 403);
    await expect(lookupGif(reference, signal())).resolves.toBeNull();
  });
});
