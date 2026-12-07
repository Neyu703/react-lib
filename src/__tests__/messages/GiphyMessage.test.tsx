import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GiphyMessage } from "../../messages/GiphyMessage.js";
import { lookupGif, type GiphyGif } from "../../messages/giphy.js";

vi.mock("../../messages/giphy.js", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../messages/giphy.js")>()),
  lookupGif: vi.fn(),
}));

const lookup = vi.mocked(lookupGif);
const gif: GiphyGif = {
  id: "abc",
  title: "Katze",
  attribution: "Ada",
  pageUrl: "https://giphy.com/gifs/abc",
  previewUrl: "https://media.giphy.com/a.gif",
  thumbnailUrl: "https://media.giphy.com/s.gif",
};
const reference = { id: "abc", apiKey: "key" };

/** A request that stays open until the test settles it. */
const pending = () => {
  let resolve: (result: GiphyGif | null) => void = () => undefined;
  let reject: (reason: Error) => void = () => undefined;
  lookup.mockReturnValueOnce(
    new Promise((done, fail) => {
      resolve = done;
      reject = fail;
    }),
  );
  return {
    resolve: (result: GiphyGif | null) => resolve(result),
    reject: () => reject(new Error("x")),
  };
};

beforeEach(() => {
  lookup.mockReset();
});
afterEach(() => vi.useRealTimers());

describe("GiphyMessage", () => {
  it("shows loading, then the GIF with its source", async () => {
    lookup.mockResolvedValue(gif);
    render(<GiphyMessage reference={reference} />);
    expect(screen.getByText("GIF wird geladen …")).toBeInTheDocument();
    expect(await screen.findByRole("img", { name: "Katze" })).toHaveAttribute("src", gif.previewUrl);
    expect(screen.getByText("Quelle: Ada")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Powered by GIPHY" })).toBeInTheDocument();
  });

  it("uses a default alt text and reports an image that fails to load", async () => {
    lookup.mockResolvedValue({ ...gif, title: "" });
    render(<GiphyMessage reference={reference} locale="en" />);
    fireEvent.error(await screen.findByRole("img", { name: "Animated GIF from GIPHY" }));
    expect(screen.getByText("GIF unavailable.")).toBeInTheDocument();
    expect(screen.queryByText(/Source/)).toBeNull();
  });

  it("reports a failed lookup", async () => {
    lookup.mockRejectedValue(new Error("offline"));
    render(<GiphyMessage reference={reference} />);
    expect(await screen.findByText("GIF nicht verfügbar.")).toBeInTheDocument();
  });

  it("gives up after 8 seconds and ignores a late answer", async () => {
    vi.useFakeTimers();
    const request = pending();
    render(<GiphyMessage reference={reference} />);
    act(() => {
      vi.advanceTimersByTime(8000);
    });
    expect(screen.getByText("GIF nicht verfügbar.")).toBeInTheDocument();
    expect(lookup.mock.calls[0]?.[1].aborted).toBe(true);
    await act(async () => request.resolve(gif));
    expect(screen.queryByRole("img", { name: "Katze" })).toBeNull();
  });

  it("aborts on unmount and ignores a late failure", async () => {
    const request = pending();
    const { unmount } = render(<GiphyMessage reference={reference} />);
    unmount();
    expect(lookup.mock.calls[0]?.[1].aborted).toBe(true);
    await act(async () => request.reject());
  });
});
