import { act, fireEvent, render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fetchImage, readImage, type MessageContent } from "../../messages/draft.js";
import { searchGiphy, type GiphyGif } from "../../messages/giphy.js";
import { MessageComposer } from "../../messages/MessageComposer.js";

vi.mock("../../messages/draft.js", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../messages/draft.js")>()),
  fetchImage: vi.fn(),
  readImage: vi.fn(),
}));
vi.mock("../../messages/giphy.js", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../messages/giphy.js")>()),
  searchGiphy: vi.fn(),
}));

const gif: GiphyGif = {
  id: "abc",
  title: "Katze",
  attribution: "Ada",
  pageUrl: "https://giphy.com/gifs/abc",
  previewUrl: "https://media.giphy.com/a.gif",
  thumbnailUrl: "https://media.giphy.com/s.gif",
};
const file = new File(["x"], "cat.png", { type: "image/png" });
const onSend = vi.fn<(message: MessageContent) => Promise<boolean>>();

const composer = (props: Partial<ComponentProps<typeof MessageComposer>> = {}) => (
  <MessageComposer busy={false} label="PC-7" onSend={onSend} {...props} />
);
const button = (name: string) => screen.getByRole("button", { name });
const editor = () =>
  screen.getByRole<HTMLTextAreaElement>("textbox", { name: /^(Nachricht|Message)$/ });
const write = (value: string) => fireEvent.change(editor(), { target: { value } });
const root = () => document.querySelector(".message-composer") as HTMLElement;
const linkForm = () => document.querySelector(".message-composer__link") as HTMLFormElement;
const openLink = () => fireEvent.click(button("Bildlink einfügen"));
const click = (name: string) => act(async () => void fireEvent.click(button(name)));
const choose = (files: unknown, label = "Bilddatei") =>
  act(async () => void fireEvent.change(screen.getByLabelText(label), { target: { files } }));
const transfer = (files: unknown, types: string[], uris = "") => ({
  files,
  types,
  dropEffect: "",
  getData: () => uris,
});
const drop = (data: ReturnType<typeof transfer>) =>
  act(async () => void fireEvent.drop(root(), { dataTransfer: data }));
const pickGif = async () => {
  fireEvent.click(button("GIFs & Memes"));
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: /^(Beliebt|Trending)$/ }));
  });
  fireEvent.click(screen.getByRole("button", { name: /Katze/ }));
};

beforeEach(() => {
  onSend.mockReset().mockResolvedValue(true);
  vi.mocked(readImage).mockReset().mockResolvedValue({ mime: "image/png", data: "AA==" });
  vi.mocked(fetchImage).mockReset().mockResolvedValue(file);
  vi.mocked(searchGiphy).mockReset().mockResolvedValue([gif]);
});

describe("text", () => {
  it("sends a message and clears the draft only when it was accepted", async () => {
    render(composer());
    expect(button("Nachricht senden")).toBeDisabled();
    expect(editor()).toHaveAttribute(
      "placeholder",
      "Nachricht an PC-7 (erscheint nach dem nächsten Ping)",
    );
    write("Hallo");
    onSend.mockResolvedValueOnce(false);
    await click("Nachricht senden");
    expect(editor()).toHaveValue("Hallo");
    await click("Nachricht senden");
    expect(onSend).toHaveBeenLastCalledWith({ text: "Hallo" });
    expect(editor()).toHaveValue("");
  });

  it("sends with Ctrl+Enter or Cmd+Enter only when a message can be sent", async () => {
    render(composer());
    fireEvent.keyDown(editor(), { key: "Enter", ctrlKey: true });
    expect(onSend).not.toHaveBeenCalled();
    write("Hallo");
    fireEvent.keyDown(editor(), { key: "Enter" });
    fireEvent.keyDown(editor(), { key: "a", ctrlKey: true });
    expect(onSend).not.toHaveBeenCalled();
    await act(async () => void fireEvent.keyDown(editor(), { key: "Enter", ctrlKey: true }));
    expect(onSend).toHaveBeenCalledWith({ text: "Hallo" });
    write("Nochmal");
    await act(async () => void fireEvent.keyDown(editor(), { key: "Enter", metaKey: true }));
    expect(onSend).toHaveBeenCalledTimes(2);
  });

  it("marks the send button as busy and puts the hint in English", () => {
    render(composer({ busy: true, locale: "en" }));
    expect(button("Send message")).toHaveAttribute("aria-busy", "true");
    expect(button("Send message")).toHaveAttribute("title", "Ctrl+Enter");
    expect(screen.getByText(/Drop an image or image link here/)).toBeInTheDocument();
  });

  it("shows length errors and a preview of formatted text", () => {
    const { rerender } = render(composer());
    write("a".repeat(501));
    expect(screen.getByRole("alert")).toHaveTextContent("500 Zeichen");
    write("**fett**");
    expect(screen.getByRole("region", { name: "Formatierte Vorschau" })).toHaveTextContent("fett");
    rerender(composer({ locale: "en" }));
    expect(screen.getByText("Formatted preview")).toBeInTheDocument();
  });
});

describe("formatting buttons", () => {
  const format = (name: string, value: string, start: number, end: number) => {
    render(composer());
    write(value);
    editor().setSelectionRange(start, end);
    fireEvent.click(button(name));
    return editor();
  };
  const selected = (field: HTMLTextAreaElement) =>
    field.value.slice(field.selectionStart, field.selectionEnd);

  it.each([
    ["Fett", "ein Wort", 4, 8, "ein **Wort**", "Wort"],
    ["Fett", "", 0, 0, "****", ""],
    ["Kursiv", "", 0, 0, "**", ""],
    ["Liste", "a\nb", 0, 3, "- a\n- b", "a\n- b"],
    ["Liste", "a\nb\nc", 2, 4, "a\n- b\nc", "b"],
    ["Liste", "a\n", 2, 2, "a\n- ", ""],
    ["Liste", "eins zwei", 4, 4, "- eins zwei", "eins zwei"],
  ])("%s turns %j (%i-%i) into %j", (name, value, start, end, result, marked) => {
    const field = format(name, value, start, end);
    expect(field).toHaveValue(result);
    expect(field).toHaveFocus();
    expect(selected(field)).toBe(marked);
  });

  it("wraps every non-empty line, keeping list markers and outer spaces", () => {
    expect(format("Kursiv", "- a\n\n b ", 0, 8)).toHaveValue("- *a*\n\n *b* ");
  });

  it.each([
    ["- Punkt", 0, 0],
    ["- Punkt", 1, 1],
    ["- a\n- b", 0, 5],
  ])("does not add a second list marker to %j at %i-%i", (value, start, end) => {
    expect(format("Liste", value, start, end)).toHaveValue(value);
  });

  it("refuses to exceed the formatted length limit", () => {
    const value = "a".repeat(999);
    expect(format("Fett", value, 0, 999)).toHaveValue(value);
  });

  it("is blocked while busy", () => {
    render(composer({ busy: true }));
    expect(button("Fett")).toBeDisabled();
    expect(editor()).toBeDisabled();
  });
});

describe("images", () => {
  it("attaches a chosen file, sends it and resets", async () => {
    render(composer());
    const opened = vi.spyOn(screen.getByLabelText<HTMLInputElement>("Bilddatei"), "click");
    fireEvent.click(button("Bild auswählen"));
    expect(opened).toHaveBeenCalled();
    await choose([file]);
    expect(screen.getByRole("img", { name: "Vorschau von cat.png" })).toHaveAttribute(
      "src",
      "data:image/png;base64,AA==",
    );
    expect(button("Bild ersetzen")).toBeEnabled();
    await click("Nachricht senden");
    expect(onSend).toHaveBeenCalledWith({
      text: "[Bildanhang]",
      attachment: { mime: "image/png", data: "AA==" },
    });
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("removes an attachment and drops one that cannot be displayed", async () => {
    render(composer());
    await choose([file]);
    fireEvent.click(button("Bild entfernen"));
    expect(screen.queryByRole("img")).toBeNull();
    await choose([file]);
    fireEvent.error(screen.getByRole("img"));
    expect(screen.getByRole("alert")).toHaveTextContent("keine Bildvorschau");
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("ignores an empty choice and refuses several files", async () => {
    render(composer());
    await choose(null);
    await choose([]);
    await choose({ length: 1 });
    expect(readImage).not.toHaveBeenCalled();
    await choose([file, file]);
    expect(screen.getByRole("alert")).toHaveTextContent("jeweils ein Bild");
  });

  it.each([
    ["de", new Error("zu groß"), "zu groß", "Bilddatei"],
    ["de", "x", "Die Bilddatei konnte nicht gelesen werden.", "Bilddatei"],
    ["en", "x", "The image could not be read.", "Image file"],
  ] as const)("shows why reading failed (%s, %s)", async (locale, reason, shown, label) => {
    vi.mocked(readImage).mockRejectedValue(reason);
    render(composer({ locale }));
    await choose([file], label);
    expect(screen.getByRole("alert")).toHaveTextContent(shown);
  });

  it("locks the composer while an image is loading", async () => {
    let finish: (loaded: File) => void = () => undefined;
    vi.mocked(fetchImage).mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    render(composer());
    write("Text");
    await drop(transfer([], ["text/uri-list"], "https://example.org/a.png"));
    expect(screen.getByRole("status")).toHaveTextContent("Bild wird geladen");
    expect(button("Nachricht senden")).toBeDisabled();
    const data = transfer([], ["Files"]);
    fireEvent.dragOver(root(), { dataTransfer: data });
    expect(data.dropEffect).toBe("none");
    expect(root()).toHaveAttribute("data-dragging", "false");
    await drop(transfer([file], ["Files"]));
    await drop(transfer([], ["text/uri-list"], "https://example.org/b.png"));
    expect(fetchImage).toHaveBeenCalledTimes(1);
    expect(readImage).not.toHaveBeenCalled();
    await act(async () => finish(file));
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("imports from a typed URL and clears the field", async () => {
    render(composer());
    expect(screen.queryByLabelText("HTTPS-Bildlink")).toBeNull();
    openLink();
    expect(button("Bildlink einfügen")).toHaveAttribute("aria-expanded", "true");
    expect(button("Bild laden")).toBeDisabled();
    fireEvent.change(screen.getByLabelText("HTTPS-Bildlink"), { target: { value: "https://example.org/cat.png" } });
    await act(async () => void fireEvent.submit(linkForm()));
    expect(fetchImage).toHaveBeenCalledWith("https://example.org/cat.png", "de");
    expect(screen.queryByLabelText("HTTPS-Bildlink")).toBeNull();
    expect(screen.getByText("cat.png")).toBeInTheDocument();
  });

  it("closes the link field with the toggle or Escape and ignores other keys", () => {
    render(composer());
    openLink();
    fireEvent.keyDown(screen.getByLabelText("HTTPS-Bildlink"), { key: "a" });
    expect(screen.getByLabelText("HTTPS-Bildlink")).toBeInTheDocument();
    fireEvent.keyDown(screen.getByLabelText("HTTPS-Bildlink"), { key: "Escape" });
    expect(screen.queryByLabelText("HTTPS-Bildlink")).toBeNull();
    openLink();
    openLink();
    expect(screen.queryByLabelText("HTTPS-Bildlink")).toBeNull();
  });

  it("closes the link field when a message is sent", async () => {
    render(composer());
    write("Hallo");
    openLink();
    await click("Nachricht senden");
    expect(screen.queryByLabelText("HTTPS-Bildlink")).toBeNull();
  });
});

describe("drag and drop", () => {
  const leave = (relatedTarget: Element) =>
    fireEvent(root(), new MouseEvent("dragleave", { bubbles: true, relatedTarget }));

  it.each(["Files", "text/uri-list"])("highlights while %s is dragged over", (type) => {
    render(composer());
    const data = transfer([], [type]);
    expect(fireEvent.dragOver(root(), { dataTransfer: data })).toBe(false);
    expect(data.dropEffect).toBe("copy");
    expect(root()).toHaveAttribute("data-dragging", "true");
    leave(editor());
    expect(root()).toHaveAttribute("data-dragging", "true");
    leave(document.body);
    expect(root()).toHaveAttribute("data-dragging", "false");
  });

  it("leaves plain text drags to the browser", () => {
    render(composer());
    const data = transfer([], ["text/plain"]);
    expect(fireEvent.dragOver(root(), { dataTransfer: data })).toBe(true);
    expect(fireEvent.drop(root(), { dataTransfer: data })).toBe(true);
    expect(fetchImage).not.toHaveBeenCalled();
  });

  it("reads a dropped file, or the first address of a dropped list", async () => {
    render(composer());
    await drop(transfer([file], ["Files"]));
    expect(readImage).toHaveBeenCalledWith(file, "de");
    const list = "# comment\r\n\r\nhttps://example.org/a.png\nhttps://example.org/b.png";
    await drop(transfer([], ["text/uri-list"], list));
    expect(fetchImage).toHaveBeenCalledExactlyOnceWith("https://example.org/a.png", "de");
  });

  it("loads nothing while busy", async () => {
    render(composer({ busy: true }));
    const data = transfer([], ["Files"]);
    fireEvent.dragOver(root(), { dataTransfer: data });
    expect(data.dropEffect).toBe("none");
    await drop(transfer([file], ["Files"]));
    expect(button("Bildlink einfügen")).toBeDisabled();
    expect(button("Bild auswählen")).toBeDisabled();
    expect(readImage).not.toHaveBeenCalled();
    expect(fetchImage).not.toHaveBeenCalled();
  });
});

describe("GIFs", () => {
  it("offers the picker only with a usable key", () => {
    const { rerender } = render(composer({ giphyKey: "not valid" }));
    expect(screen.queryByRole("button", { name: "GIFs & Memes" })).toBeNull();
    rerender(composer({ giphyKey: "key" }));
    expect(button("GIFs & Memes")).toBeEnabled();
  });

  it("replaces an image by the chosen GIF and sends it", async () => {
    render(composer({ giphyKey: "key" }));
    await choose([file]);
    await pickGif();
    expect(screen.getByRole("img", { name: "Vorschau von Katze" })).toHaveAttribute(
      "src",
      gif.previewUrl,
    );
    expect(screen.getByRole("link", { name: "Ada" })).toHaveAttribute("href", gif.pageUrl);
    await click("Nachricht senden");
    expect(onSend).toHaveBeenCalledWith({ text: "[Online-GIF]", giphy_id: "abc" });
    expect(screen.queryByText("Katze")).toBeNull();
  });

  it("keeps the GIF when its preview fails, until it is removed", async () => {
    render(composer({ giphyKey: "key" }));
    await pickGif();
    fireEvent.error(screen.getByRole("img", { name: "Vorschau von Katze" }));
    expect(screen.getByText("Vorschau nicht verfügbar.")).toBeInTheDocument();
    expect(button("Nachricht senden")).toBeEnabled();
    fireEvent.click(button("GIF entfernen"));
    expect(button("Nachricht senden")).toBeDisabled();
  });

  it("is labelled in English", async () => {
    vi.mocked(searchGiphy).mockResolvedValue([{ ...gif, previewUrl: "" }]);
    render(composer({ giphyKey: "key", locale: "en", buttonClassName: "btn" }));
    expect(editor()).toHaveAttribute("placeholder", "Message to PC-7 (appears after the next ping)");
    await pickGif();
    expect(screen.getByText("Preview unavailable")).toBeInTheDocument();
    expect(button("Remove image")).toHaveClass("btn");
  });
});
