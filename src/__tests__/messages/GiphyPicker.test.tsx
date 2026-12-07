import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GiphyPicker } from "../../messages/GiphyPicker.js";
import { searchGiphy, type GiphyGif } from "../../messages/giphy.js";

vi.mock("../../messages/giphy.js", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../messages/giphy.js")>()),
  searchGiphy: vi.fn(),
}));

const search = vi.mocked(searchGiphy);
const gif = (id: string): GiphyGif => ({
  id,
  title: `Titel ${id}`,
  attribution: "Ada",
  pageUrl: `https://giphy.com/gifs/${id}`,
  previewUrl: `https://media.giphy.com/${id}.gif`,
  thumbnailUrl: `https://media.giphy.com/${id}s.gif`,
});
const button = (name: string) => screen.getByRole("button", { name });
const input = () => screen.getByRole("searchbox");
const type = (value: string) => fireEvent.change(input(), { target: { value } });
const click = (name: string) => act(async () => void fireEvent.click(button(name)));
const submit = () => fireEvent.submit(input().closest("form") as HTMLFormElement);
const open = () => fireEvent.click(button("GIFs & Memes"));
const picker = (apiKey = "key", disabled = false) => (
  <GiphyPicker apiKey={apiKey} disabled={disabled} onSelect={() => undefined} />
);

beforeEach(() => {
  search.mockReset().mockResolvedValue([gif("a"), gif("b")]);
});

describe("GiphyPicker", () => {
  it("opens with a focused search field and closes again", () => {
    render(picker());
    expect(button("GIFs & Memes")).toHaveAttribute("aria-expanded", "false");
    open();
    expect(input()).toHaveFocus();
    expect(button("Suchen")).toBeDisabled();
    fireEvent.click(button("Schließen"));
    expect(screen.queryByRole("region")).toBeNull();
    expect(button("GIFs & Memes")).toHaveFocus();
    open();
    open();
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("closes on Escape only and keeps it from the surroundings", () => {
    const outer = vi.fn();
    render(<div onKeyDown={outer}>{picker()}</div>);
    open();
    fireEvent.keyDown(input(), { key: "a" });
    expect(screen.getByRole("region")).toBeInTheDocument();
    outer.mockClear();
    fireEvent.keyDown(input(), { key: "Escape" });
    expect(screen.queryByRole("region")).toBeNull();
    expect(outer).not.toHaveBeenCalled();
  });

  it("searches the trimmed term, moves into the results and selects one", async () => {
    const onSelect = vi.fn();
    render(<GiphyPicker apiKey="key" disabled={false} onSelect={onSelect} />);
    open();
    expect(fireEvent.keyDown(input(), { key: "ArrowDown" })).toBe(true);
    type("  katze ");
    await click("Suchen");
    expect(search).toHaveBeenCalledWith("key", "katze", expect.anything());
    fireEvent.keyDown(input(), { key: "ArrowDown" });
    expect(button("Titel a")).toHaveFocus();
    expect(screen.getAllByRole("link", { name: "Ada" })[1]).toHaveAttribute("href", gif("b").pageUrl);
    fireEvent.click(button("Titel b"));
    expect(onSelect).toHaveBeenCalledWith(gif("b"));
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("does not search for a blank term", () => {
    render(picker());
    open();
    type("   ");
    submit();
    expect(search).not.toHaveBeenCalled();
  });

  it("shows trending results with English labels and an empty answer", async () => {
    render(
      <GiphyPicker apiKey="key" disabled={false} onSelect={vi.fn()} locale="en" buttonClassName="btn" />,
    );
    open();
    type("x");
    await click("Trending");
    expect(input()).toHaveValue("");
    expect(search).toHaveBeenCalledWith("key", null, expect.anything());
    expect(button("Choose Titel a · Ada")).toHaveClass("btn");
    search.mockResolvedValue([]);
    await click("Trending");
    expect(screen.getByRole("status")).toHaveTextContent("No GIFs found.");
  });

  it("offers a retry of the same term after a failure", async () => {
    search.mockRejectedValueOnce(new Error("offline"));
    render(picker());
    open();
    type("hund");
    await click("Suchen");
    expect(screen.getByRole("alert")).toHaveTextContent("gerade nicht verfügbar");
    await click("Erneut versuchen");
    expect(search).toHaveBeenLastCalledWith("key", "hund", expect.anything());
    expect(screen.getByRole("list", { name: "GIF-Suchergebnisse" })).toBeInTheDocument();
  });

  it.each(["resolve", "reject"] as const)("discards an outdated request that would %s", async (outcome) => {
    let settle: () => void = () => undefined;
    search.mockReturnValueOnce(
      new Promise((resolve, reject) => {
        settle = outcome === "resolve" ? () => resolve([gif("old")]) : () => reject(new Error("x"));
      }),
    );
    render(picker());
    open();
    type("alt");
    await click("Suchen");
    expect(screen.getByRole("status")).toHaveTextContent("GIFs werden gesucht");
    type("neu");
    await act(async () => settle());
    expect(screen.queryByRole("list")).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("starts over with a new key and blocks searching while disabled", async () => {
    const { rerender } = render(picker());
    open();
    type("x");
    await click("Suchen");
    rerender(picker("other"));
    expect(input()).toHaveValue("");
    expect(screen.queryByRole("list")).toBeNull();
    type("y");
    rerender(picker("other", true));
    search.mockClear();
    submit();
    expect(search).not.toHaveBeenCalled();
    expect(button("Beliebt")).toBeDisabled();
  });
});
