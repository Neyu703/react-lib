import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { MessageLinkPreview, type LinkPreview } from "../../messages/MessageLinkPreview.js";
import { MessageText } from "../../messages/MessageText.js";
import { firstPreviewLink, messagePlainText } from "../../messages/text.js";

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
