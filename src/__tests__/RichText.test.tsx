import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RichText } from "../web/display/RichText.js";

const html = (text: string): string =>
  render(<RichText text={text} />).container.firstElementChild?.innerHTML ?? "";

describe("RichText", () => {
  it("adds the given class to its own", () => {
    const { container, rerender } = render(<RichText text="a" />);
    expect(container.firstElementChild).toHaveAttribute("class", "rich-text");
    rerender(<RichText text="a" className="note" />);
    expect(container.firstElementChild).toHaveAttribute("class", "rich-text note");
  });

  it("renders nothing inside for empty and blank text", () => {
    expect(html("")).toBe("");
    expect(html("  \n\n")).toBe("");
  });

  it("keeps single line breaks and splits paragraphs at blank lines", () => {
    expect(html("a\r\nb\rc\n\nd")).toBe(
      "<p><span>a</span><span><br>b</span><span><br>c</span></p><p><span>d</span></p>",
    );
  });

  it("formats bold, italic, code and nested emphasis", () => {
    expect(html("`**c**` _d_ *e*")).toBe(
      "<p><span><code>**c**</code> <em>d</em> <em>e</em></span></p>",
    );
    expect(html("**fett _kursiv_**")).toBe(
      "<p><span><strong>fett <em>kursiv</em></strong></span></p>",
    );
  });

  it("builds bullet and numbered lists", () => {
    expect(html("- a\n* b\n1. c\n2) d\ne")).toBe(
      "<ul><li>a</li><li>b</li></ul><ol><li>c</li><li>d</li></ol><p><span>e</span></p>",
    );
    expect(html("- a\n\n- b")).toBe("<ul><li>a</li></ul><ul><li>b</li></ul>");
  });

  it("never turns text into markup", () => {
    const { container } = render(<RichText text="<img src=x onerror=alert(1)>" />);
    expect(container.querySelector("img")).toBeNull();
    expect(container).toHaveTextContent("<img src=x onerror=alert(1)>");
  });

  it.each([
    "my_file_name.txt",
    "https://example.org/a_b_/_c_",
    "https://example.org/hilfe?filter=*x*",
  ])("keeps %s literal", (text) => {
    expect(html(text)).toBe(`<p><span>${text}</span></p>`);
  });

  it("still formats around a web address", () => {
    expect(html("**siehe https://example.org/_a_**")).toBe(
      "<p><span><strong>siehe https://example.org/_a_</strong></span></p>",
    );
  });
});
