import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EffectImage } from "../web/display/EffectImage.js";
import { readPixels } from "../effects/readPixels.js";
import { MODIFIER_EFFECTS, RARITY_TIERS } from "../effects/presets.js";

const images: FakeImage[] = [];
class FakeImage {
  onload: (() => void) | null = null;
  crossOrigin = "";
  src = "";
  naturalWidth = 4;
  naturalHeight = 2;
  constructor() {
    images.push(this);
  }
}

// 4 x 2: two opaque colours, the rest see-through
const data = new Uint8ClampedArray(32);
data.set([10, 20, 30, 255, 200, 200, 200, 255]);

const context = {
  imageSmoothingEnabled: true,
  drawImage: vi.fn(),
  getImageData: vi.fn(() => ({ data })),
  createImageData: vi.fn((width: number, height: number) => ({ data: new Uint8ClampedArray(width * height * 4) })),
  putImageData: vi.fn(),
};
const getContext = vi.spyOn(HTMLCanvasElement.prototype, "getContext");

const load = () => act(() => images.at(-1)?.onload?.());
const gold = RARITY_TIERS[2]!;
const toxic = MODIFIER_EFFECTS[0]!;

beforeEach(() => {
  images.length = 0;
  vi.stubGlobal("Image", FakeImage);
  vi.stubGlobal("matchMedia", () => ({ matches: true }) as MediaQueryList);
  getContext.mockReturnValue(context as unknown as CanvasRenderingContext2D);
  context.getImageData.mockImplementation(() => ({ data }));
  context.putImageData.mockClear();
});
afterEach(() => vi.unstubAllGlobals());

describe("readPixels", () => {
  const image = new FakeImage() as unknown as HTMLImageElement;

  it("returns colours and holes, scaled to the resolution", () => {
    expect(readPixels(image, 128)?.[0]).toEqual(["#0a141e", "#c8c8c8", null, null]);
    context.getImageData.mockReturnValueOnce({ data: new Uint8ClampedArray(8) });
    expect(readPixels(image, 2)).toEqual([[null, null]]);
  });

  it("gives up without a canvas or with foreign pixels", () => {
    context.getImageData.mockImplementationOnce(() => {
      throw new Error("tainted");
    });
    expect(readPixels(image, 128)).toBeNull();
    getContext.mockReturnValueOnce(null);
    expect(readPixels(image, 128)).toBeNull();
  });
});

describe("EffectImage", () => {
  it("is a plain image without an effect", () => {
    render(<EffectImage src="gem.png" alt="Gem" />);
    expect(screen.getByRole("img", { name: "Gem" })).toHaveAttribute("src", "gem.png");
    expect(images).toHaveLength(0);
  });

  it("shows the image until loaded, then draws rarity and modifier", () => {
    render(<EffectImage src="gem.png" alt="Gold gem" look={gold} modifier={toxic} className="big" />);
    expect(screen.getByRole("img", { name: "Gold gem" }).tagName).toBe("IMG");
    load();
    const canvas = screen.getByRole("img", { name: "Gold gem" });
    expect(canvas.tagName).toBe("CANVAS");
    expect(canvas).toHaveClass("effect-image", "big");
    expect(context.putImageData).toHaveBeenCalledTimes(1);
  });

  it("draws a modifier alone, decorative without alt", () => {
    const { container } = render(<EffectImage src="gem.png" alt="" modifier={toxic} />);
    load();
    expect(container.querySelector("canvas")).toHaveAttribute("role", "presentation");
    expect(context.putImageData).toHaveBeenCalledTimes(1);
  });

  it("stays an image when the pixels cannot be read, and reloads for a new source", () => {
    context.getImageData.mockImplementationOnce(() => {
      throw new Error("tainted");
    });
    const { rerender } = render(<EffectImage src="gem.png" alt="Gem" look={gold} />);
    load();
    expect(screen.getByRole("img").tagName).toBe("IMG");
    rerender(<EffectImage src="ore.png" alt="Ore" look={gold} />);
    load();
    expect(screen.getByRole("img", { name: "Ore" }).tagName).toBe("CANVAS");
  });
});
