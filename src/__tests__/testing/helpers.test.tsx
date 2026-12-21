import { configureStore } from "@reduxjs/toolkit";
import { screen } from "@testing-library/react";
import { useSelector } from "react-redux";
import { describe, expect, it, vi } from "vitest";
import { FakeEventSource, renderHookWithStore, renderWithStore } from "../../testing/index.js";

const hooks = vi.hoisted(() => ({ afterEachCallbacks: [] as (() => void)[] }));
const cleanupSpy = vi.hoisted(() => vi.fn());
const resetSpy = vi.hoisted(() => vi.fn());
const installSpy = vi.hoisted(() => vi.fn());
// The real stubs: the module is mocked below for the setup-entry test.
const { installDomStubs } = await vi.importActual<typeof import("../../testing/domStubs.js")>("../../testing/domStubs.js");

vi.mock("vitest", async (importOriginal) => ({
  ...(await importOriginal<typeof import("vitest")>()),
  afterEach: (callback: () => void) => hooks.afterEachCallbacks.push(callback),
}));
vi.mock("@testing-library/react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@testing-library/react")>()),
  cleanup: cleanupSpy,
}));
vi.mock("../../testing/reset.js", () => ({ resetReactLib: resetSpy }));
vi.mock("../../testing/domStubs.js", () => ({ installDomStubs: installSpy }));

function makeCounterStore(value: number) {
  return configureStore({ reducer: { counter: (state: number = value) => state } });
}

function Counter() {
  const value = useSelector((state: { counter: number }) => state.counter);
  return <p>Zähler {value}</p>;
}

describe("installDomStubs", () => {
  it("stubs matchMedia, scrollIntoView and pointer capture when they are missing", () => {
    const originalMatchMedia = window.matchMedia;
    const originalScroll = Element.prototype.scrollIntoView;
    const originalCapture = Element.prototype.setPointerCapture;
    // Setting them to undefined makes them "missing" for the stub check, as in plain jsdom.
    (window as { matchMedia?: unknown }).matchMedia = undefined;
    (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView = undefined;
    (Element.prototype as { setPointerCapture?: unknown }).setPointerCapture = undefined;
    try {
      installDomStubs();
      expect(window.matchMedia("(min-width: 1px)").matches).toBe(false);
      expect(window.matchMedia("(min-width: 1px)").media).toBe("(min-width: 1px)");
      expect(window.matchMedia("q").dispatchEvent(new Event("change"))).toBe(false);
      const matchMediaStub = window.matchMedia("q");
      matchMediaStub.addListener(() => undefined);
      matchMediaStub.removeListener(() => undefined);
      matchMediaStub.addEventListener("change", () => undefined);
      matchMediaStub.removeEventListener("change", () => undefined);
      expect(Element.prototype.scrollIntoView).toBeTypeOf("function");
      expect(Element.prototype.setPointerCapture).toBeTypeOf("function");
    } finally {
      window.matchMedia = originalMatchMedia;
      Element.prototype.scrollIntoView = originalScroll;
      Element.prototype.setPointerCapture = originalCapture;
    }
  });

  it("keeps stubs that already exist and is safe to call twice", () => {
    const customMatchMedia = (query: string) => ({ media: query, matches: true }) as MediaQueryList;
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = customMatchMedia;
    const originalScroll = Element.prototype.scrollIntoView;
    const ownScroll = () => undefined;
    Element.prototype.scrollIntoView = ownScroll;
    try {
      installDomStubs();
      expect(window.matchMedia).toBe(customMatchMedia);
      expect(Element.prototype.scrollIntoView).toBe(ownScroll);
    } finally {
      window.matchMedia = originalMatchMedia;
      Element.prototype.scrollIntoView = originalScroll;
    }
  });
});

describe("FakeEventSource", () => {
  afterEachReset();

  it("records every connection with its url and starts connecting", () => {
    const source = new FakeEventSource("/api/stream");
    expect(FakeEventSource.instances).toEqual([source]);
    expect(source.url).toBe("/api/stream");
    expect(source.readyState).toBe(FakeEventSource.CONNECTING);
  });

  it("delivers emitted data as JSON to the matching listeners only", () => {
    const source = new FakeEventSource("/api/stream");
    const received: string[] = [];
    const listener = (event: MessageEvent<string>) => received.push(event.data);
    source.addEventListener("job", listener);
    source.addEventListener("job", listener);
    source.addEventListener("ping", () => received.push("ping"));
    source.emit("job", { id: 1 });
    expect(received).toEqual(['{"id":1}']);
    source.removeEventListener("job", listener);
    source.removeEventListener("unknown", listener);
    source.emit("job", 2);
    expect(received).toEqual(['{"id":1}']);
    source.emit("nobody", 3);
    expect(received).toEqual(['{"id":1}']);
  });

  it("opens, fails and closes, calling the handlers when they are set", () => {
    const source = new FakeEventSource("/api/stream");
    source.open();
    expect(source.readyState).toBe(FakeEventSource.OPEN);
    const opened = vi.fn();
    const failed = vi.fn();
    source.onopen = opened;
    source.onerror = failed;
    source.open();
    expect(opened).toHaveBeenCalledTimes(1);
    source.fail();
    expect(source.readyState).toBe(FakeEventSource.CLOSED);
    expect(failed).toHaveBeenCalledTimes(1);
    source.onerror = null;
    source.fail();
    source.close();
    expect(source.readyState).toBe(FakeEventSource.CLOSED);
  });

  it("forgets its instances on reset", () => {
    new FakeEventSource("/a");
    FakeEventSource.reset();
    expect(FakeEventSource.instances).toEqual([]);
  });
});

describe("renderWithStore", () => {
  it("renders under the given store and returns it", () => {
    const store = makeCounterStore(4);
    const { store: returned } = renderWithStore(<Counter />, store);
    expect(returned).toBe(store);
    expect(screen.getByText("Zähler 4")).toBeTruthy();
  });
});

describe("renderHookWithStore", () => {
  it("runs the hook under the given store with initial props", () => {
    const store = makeCounterStore(7);
    const { result, store: returned } = renderHookWithStore(
      ({ factor }: { factor: number }) => useSelector((state: { counter: number }) => state.counter * factor),
      store,
      { initialProps: { factor: 2 } },
    );
    expect(returned).toBe(store);
    expect(result.current).toBe(14);
  });

  it("works without initial props", () => {
    const store = makeCounterStore(3);
    const { result } = renderHookWithStore(() => useSelector((state: { counter: number }) => state.counter), store);
    expect(result.current).toBe(3);
  });
});

describe("setup entry", () => {
  it("installs the DOM stubs once and cleans up and resets after each test", async () => {
    await import("../../testing/setup.js");
    expect(installSpy).toHaveBeenCalledTimes(1);
    expect(hooks.afterEachCallbacks).toHaveLength(1);
    hooks.afterEachCallbacks.forEach((callback) => callback());
    expect(cleanupSpy).toHaveBeenCalledTimes(1);
    expect(resetSpy).toHaveBeenCalledTimes(1);
  });
});

function afterEachReset(): void {
  vi.stubGlobal("EventSource", FakeEventSource);
}
