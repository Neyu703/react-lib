import { act, fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { MessageLinkPreview, type LinkPreview } from "../../messages/MessageLinkPreview.js";
import { MessageText } from "../../messages/MessageText.js";
import { editorText, firstPreviewLink, messagePlainText } from "../../messages/text.js";

it("preserves URLs with literal stars and applies formatting to surrounding text", () => {
  const url = "https://example.org/hilfe?filter=*x*";
  const source = `**Achtung**\n- Anleitung (${url}).\n- *Danach*`;
  expect(messagePlainText(source)).toBe(`Achtung\n• Anleitung (${url}).\n• Danach`);
  expect(firstPreviewLink(source)).toBe(url);

  render(
    <MessageText
      text={source}
      formatted
      renderLink={(href, label) => <a href={href}>{label}</a>}
    />,
  );
  expect(screen.getByText("Achtung").tagName).toBe("STRONG");
  expect(screen.getByText("Danach").tagName).toBe("EM");
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  expect(screen.getByRole("link", { name: url })).toHaveAttribute("href", url);
});

it("keeps literal Markdown and filters unusable preview links", () => {
  render(<MessageText className="preview" text="**<script>** https://example.org/" />);
  expect(screen.getByText("**<script>** https://example.org/")).toHaveClass("preview");
  expect(screen.queryByRole("link")).toBeNull();
  expect(firstPreviewLink("http://example.org https://user:pass@example.org https://example.org:8443")).toBeUndefined();
  expect(firstPreviewLink("https://example.org/wiki/(A)]!")).toBe("https://example.org/wiki/(A)");
});

it("loads a link preview only when requested and renders the app link", async () => {
  const url = "https://example.org/";
  const preview: LinkPreview = { title: "Plan", description: "Anleitung", thumbnail: "data:image/png;base64,AA==" };
  const load = vi.fn<(url: string) => Promise<LinkPreview | null>>().mockResolvedValue(preview);
  render(
    <MessageLinkPreview
      url={url}
      loadPreview={load}
      locale="en"
      buttonClassName="existing-button"
      renderLink={(href, label) => <a href={href}>{label}</a>}
    />,
  );
  const button = screen.getByRole("button", { name: "Load preview" });
  expect(button).toHaveClass("existing-button");
  expect(load).not.toHaveBeenCalled();
  fireEvent.click(button);
  expect(screen.getByRole("status")).toHaveTextContent("Loading preview");
  expect(await screen.findByRole("link", { name: "Plan" })).toHaveAttribute("href", url);
  expect(screen.getByAltText("")).toHaveAttribute("src", preview.thumbnail);
});

it("shows a fallback for an unavailable preview", async () => {
  const load = vi.fn<(url: string) => Promise<LinkPreview | null>>().mockRejectedValue(new Error("network"));
  render(<MessageLinkPreview url="https://example.org/" loadPreview={load} />);
  fireEvent.click(screen.getByRole("button", { name: "Vorschau laden" }));
  expect(await screen.findByText("Keine Vorschau verfügbar.")).toBeVisible();
});

it("offers another try after a failed or empty preview and asks the host again only on that click", async () => {
  const load = vi
    .fn<(url: string) => Promise<LinkPreview | null>>()
    .mockRejectedValueOnce(new Error("network"))
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce({ title: "Plan", description: "", thumbnail: "" });
  render(<MessageLinkPreview url="https://example.org/a" loadPreview={load} locale="en" buttonClassName="existing-button" />);
  fireEvent.click(screen.getByRole("button", { name: "Load preview" }));
  expect(await screen.findByText("No preview available.")).toBeVisible();
  expect(load).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(screen.getByRole("status")).toHaveTextContent("Loading preview");
  expect(await screen.findByText("No preview available.")).toBeVisible();
  expect(screen.getByRole("button", { name: "Try again" })).toHaveClass("existing-button");
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByRole("link", { name: "Plan" })).toBeVisible();
  expect(load).toHaveBeenCalledTimes(3);
  expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
});

it("never shows the answer for one address under another and asks again for the new one", async () => {
  let answerFirst: (preview: LinkPreview | null) => void = () => undefined;
  const load = vi
    .fn<(url: string) => Promise<LinkPreview | null>>()
    .mockImplementationOnce(() => new Promise((resolve) => (answerFirst = resolve)))
    .mockResolvedValue({ title: "B-Titel", description: "", thumbnail: "" });
  const { rerender } = render(<MessageLinkPreview url="https://a.example/" loadPreview={load} />);
  fireEvent.click(screen.getByRole("button", { name: "Vorschau laden" }));
  expect(screen.getByRole("status")).toHaveTextContent("Vorschau wird geladen");
  rerender(<MessageLinkPreview url="https://b.example/" loadPreview={load} />);
  expect(screen.getByRole("button", { name: "Vorschau laden" })).toBeVisible();
  answerFirst({ title: "A-Titel", description: "", thumbnail: "" });
  await act(async () => undefined);
  expect(screen.queryByText("A-Titel")).toBeNull();
  expect(screen.getByRole("button", { name: "Vorschau laden" })).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Vorschau laden" }));
  expect(await screen.findByRole("link", { name: "B-Titel" })).toHaveAttribute("href", "https://b.example/");
  expect(load).toHaveBeenLastCalledWith("https://b.example/");
});

it("ignores a late answer for the old address after the new one was loaded", async () => {
  let answerFirst: (preview: LinkPreview | null) => void = () => undefined;
  const load = vi
    .fn<(url: string) => Promise<LinkPreview | null>>()
    .mockImplementationOnce(() => new Promise((resolve) => (answerFirst = resolve)))
    .mockResolvedValue({ title: "B-Titel", description: "", thumbnail: "" });
  const { rerender } = render(<MessageLinkPreview url="https://a.example/" loadPreview={load} />);
  fireEvent.click(screen.getByRole("button", { name: "Vorschau laden" }));
  rerender(<MessageLinkPreview url="https://b.example/" loadPreview={load} />);
  fireEvent.click(screen.getByRole("button", { name: "Vorschau laden" }));
  expect(await screen.findByRole("link", { name: "B-Titel" })).toBeVisible();
  answerFirst({ title: "A-Titel", description: "", thumbnail: "" });
  await act(async () => undefined);
  expect(screen.getByRole("link", { name: "B-Titel" })).toHaveAttribute("href", "https://b.example/");
  expect(screen.queryByText("A-Titel")).toBeNull();
});

it("skips an address that cannot be parsed", () => {
  expect(firstPreviewLink("https://[ und https://example.org/b")).toBe("https://example.org/b");
});

it("formats without a link renderer, with and without a wrapper class", () => {
  const { container, rerender } = render(<MessageText text={"*a* https://example.org/\n- b"} formatted />);
  expect(container.querySelector("a")).toBeNull();
  expect(container.firstElementChild).toHaveClass("message-text");
  rerender(<MessageText text="a" formatted className="wrap" />);
  expect(container.firstElementChild?.tagName).toBe("DIV");
  expect(container.firstElementChild).toHaveClass("wrap");
  rerender(<MessageText text="a" />);
  expect(container.firstElementChild).toHaveAttribute("class", "message-text");
});

it("links to the host in a new tab when the preview has no title, image or description", async () => {
  const load = () => Promise.resolve({ title: "", description: "", thumbnail: "" });
  const { container } = render(<MessageLinkPreview url="https://example.org/x" loadPreview={load} />);
  fireEvent.click(screen.getByRole("button", { name: "Vorschau laden" }));
  const link = await screen.findByRole("link", { name: "example.org" });
  expect(link).toHaveAttribute("rel", "noopener noreferrer");
  expect(link).toHaveAttribute("target", "_blank");
  expect(container.querySelector("img, small, figcaption span")).toBeNull();
});

const dom = (html: string) => {
  const root = document.createElement("div");
  root.innerHTML = html;
  return root;
};

it.each([
  ["plain text with spaces and zero-width marks", "a\u00a0b\u200bc", "a bc"],
  ["bold and italic tags", "<b>a</b> <strong>b</strong> <i>c</i> <em>d</em>", "**a** **b** *c* *d*"],
  ["other tags without markers", "<span>a</span><u>b</u>", "ab"],
  ["bold inside italic and italic inside bold", "<b><i>a</i></b> <i><b>b</b></i>", "***a*** ***b***"],
  ["a partly italic bold text", "<b>a <i>b</i> c</b>", "**a** ***b*** **c**"],
  ["outer spaces stay outside the markers", "x<b> a </b>y", "x **a** y"],
  ["markers on every line of a multi-line run", "<b>a<br> <br>b</b>", "**a**\n \n**b**"],
  ["empty or blank emphasis", "x<b></b><i> </i>y", "x y"],
  ["comments are ignored", "a<!-- c -->b", "ab"],
  ["lines of a text run split by breaks", "a<br>b", "a\nb"],
  ["first line bare, the rest in blocks", "eins<div>zwei</div><p>drei</p>", "eins\nzwei\ndrei"],
  ["an empty block is an empty line", "a<div><br></div><div>b</div>", "a\n\nb"],
  ["a block ending in a break loses it", "<div>a<br></div>", "a"],
  ["a block with a break inside keeps both lines", "<div>a<br>b</div>", "a\nb"],
  ["list items become dashes", "a<ul><li>b</li><li><b>c</b></li></ul>d", "a\n- b\n- **c**\nd"],
  ["an ordered list also becomes dashes", "<ol><li>x</li></ol>", "- x"],
  ["an empty list item stays a dash", "<ul><li><br></li></ul>", "- "],
  ["nothing at all", "", ""],
])("editorText turns %s", (_name, html, expected) => {
  expect(editorText(dom(html))).toBe(expected);
});

it("recognises bold italic with three stars", () => {
  expect(messagePlainText("***beides*** und **fett** und *kursiv*")).toBe("beides und fett und kursiv");
  render(<MessageText text="***beides***" formatted />);
  const emphasised = screen.getByText("beides");
  expect(emphasised.tagName).toBe("EM");
  expect(emphasised.parentElement?.tagName).toBe("STRONG");
});
