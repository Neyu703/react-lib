import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ApiError,
  createApiClient,
  errorMessage,
  readLaunchToken,
  type ApiClientOptions,
} from "../../core/index.js";

const answer = (body: unknown, status = 200): Response =>
  new Response(typeof body === "string" ? body : JSON.stringify(body), { status });

const stubFetch = (...results: (Response | Error)[]) => {
  const fetchMock = vi.fn(async () => {
    const next = results.shift() as Response | Error;
    if (next instanceof Error) throw next;
    return next;
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

const clientOf = (options: Partial<ApiClientOptions> = {}) =>
  createApiClient({ tokenHeader: "X-Token", token: "secret", ...options });

const abortError = () => new DOMException("aborted", "AbortError");

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  sessionStorage.clear();
  window.history.replaceState(null, "", "/");
});

describe("errorMessage", () => {
  it("prefers detail, then error, then the fallback with the status", async () => {
    expect(await errorMessage(answer({ detail: "d", error: "e" }, 400), "x")).toBe("d");
    expect(await errorMessage(answer({ error: "e" }, 400), "x")).toBe("e");
    expect(await errorMessage(answer({ detail: 5 }, 400), "x")).toBe("x (400).");
    expect(await errorMessage(answer("<html>", 502), "x")).toBe("x (502).");
  });
});

describe("ApiError", () => {
  it("carries status and superseded", () => {
    const error = new ApiError("m");
    expect([error.name, error.status, error.superseded]).toEqual(["ApiError", null, false]);
    expect(new ApiError("m", 404, true)).toMatchObject({ status: 404, superseded: true });
  });
});

describe("createApiClient", () => {
  it("sends GET with the token header and returns the JSON", async () => {
    const fetchMock = stubFetch(answer({ a: 1 }));
    expect(await clientOf().get("/api/x")).toEqual({ a: 1 });
    expect(fetchMock).toHaveBeenCalledWith("/api/x", { method: "GET", headers: { "X-Token": "secret" } });
  });

  it("sends a JSON body with POST and PUT, reads token and base URL at call time", async () => {
    let token = "one";
    const fetchMock = stubFetch(answer({}), answer({}));
    const client = clientOf({ token: () => token, baseUrl: () => "/api/instances/a" });
    await client.post("/p", { x: 1 });
    token = "";
    await client.put("/q", [1]);
    expect(fetchMock.mock.calls[0]).toEqual([
      "/api/instances/a/p",
      { method: "POST", headers: { "X-Token": "one", "Content-Type": "application/json" }, body: '{"x":1}' },
    ]);
    expect(fetchMock.mock.calls[1]).toEqual([
      "/api/instances/a/q",
      { method: "PUT", headers: { "Content-Type": "application/json" }, body: "[1]" },
    ]);
  });

  it("takes the error text from error or detail and falls back to the status text", async () => {
    stubFetch(answer({ error: "kaputt" }, 400), answer({ detail: "d" }, 422), answer({ error: "" }, 500), answer("x", 502));
    const client = clientOf({ texts: { status: (status) => `Fehler ${status}` } });
    await expect(client.get("/a")).rejects.toMatchObject({ message: "kaputt", status: 400 });
    await expect(client.get("/a")).rejects.toMatchObject({ message: "d", status: 422 });
    await expect(client.get("/a")).rejects.toMatchObject({ message: "Fehler 500" });
    await expect(client.get("/a")).rejects.toMatchObject({ message: "Fehler 502" });
  });

  it("calls onUnauthorized for a 401 and still throws", async () => {
    stubFetch(answer({ error: "no" }, 401));
    const onUnauthorized = vi.fn();
    await expect(clientOf({ onUnauthorized }).get("/a")).rejects.toBeInstanceOf(ApiError);
    expect(onUnauthorized).toHaveBeenCalledOnce();
  });

  it("throws for an answer that is no JSON, or tolerates it", async () => {
    stubFetch(answer("<html>"), answer("<html>"));
    await expect(clientOf().get("/a")).rejects.toMatchObject({ message: "The answer is not JSON.", status: 200 });
    expect(await clientOf({ nonJson: "tolerate" }).get("/a")).toEqual({});
  });

  it("rethrows a network error as it is, or turns it into the offline text", async () => {
    const failure = new TypeError("fetch failed");
    stubFetch(failure, failure);
    await expect(clientOf().get("/a")).rejects.toBe(failure);
    await expect(clientOf({ texts: { offline: "weg" } }).get("/a")).rejects.toMatchObject({ message: "weg", status: null });
  });

  it("reports the activity of labelled paths without the query string", async () => {
    stubFetch(answer({}), answer({}), answer({}, 500));
    const sink = { begin: vi.fn(() => 7), end: vi.fn() };
    const client = clientOf({
      activity: { sink: () => sink, label: (path) => (path === "/a" ? "Loading" : undefined) },
    });
    await client.get("/a?x=1");
    expect(sink.begin).toHaveBeenCalledWith("Loading");
    expect(sink.end).toHaveBeenCalledWith(7);
    await client.get("/b");
    expect(sink.begin).toHaveBeenCalledOnce();
    await expect(client.get("/a")).rejects.toBeInstanceOf(ApiError);
    expect(sink.end).toHaveBeenCalledTimes(2);
  });

  it("fires onSlow after the delay and stops the timers when the answer comes", async () => {
    vi.useFakeTimers();
    let release: (response: Response) => void = () => undefined;
    vi.stubGlobal("fetch", () => new Promise<Response>((resolve) => (release = resolve)));
    const onSlow = vi.fn();
    const call = clientOf({ slowAfterMs: 100 }).get("/a", { onSlow });
    await vi.advanceTimersByTimeAsync(99);
    expect(onSlow).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(onSlow).toHaveBeenCalledOnce();
    release(answer({ ok: true }));
    expect(await call).toEqual({ ok: true });
    expect(vi.getTimerCount()).toBe(0);
  });

  it("uses 4000 ms as the default slow delay and no limit without timeoutMs", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", (_: string, init: RequestInit) => new Promise<Response>((_, reject) =>
      init.signal?.addEventListener("abort", () => reject(abortError()))));
    const onSlow = vi.fn();
    const controller = new AbortController();
    const call = clientOf().get("/a", { onSlow, signal: controller.signal });
    const outcome = expect(call).rejects.toMatchObject({ superseded: true });
    await vi.advanceTimersByTimeAsync(4000);
    expect(onSlow).toHaveBeenCalledOnce();
    controller.abort();
    await outcome;
  });

  it("gives up after the time limit", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", (_: string, init: RequestInit) => new Promise<Response>((_, reject) =>
      init.signal?.addEventListener("abort", () => reject(abortError()))));
    const call = clientOf({ timeoutMs: 600000, texts: { timeout: (ms) => `after ${ms / 1000} s` } }).get("/a", {});
    const outcome = expect(call).rejects.toMatchObject({ message: "after 600 s", superseded: false, status: null });
    await vi.advanceTimersByTimeAsync(600000);
    await outcome;
  });

  it("reports a call cancelled by the app as superseded", async () => {
    vi.stubGlobal("fetch", (_: string, init: RequestInit) => new Promise<Response>((_, reject) =>
      init.signal?.addEventListener("abort", () => reject(abortError()))));
    const controller = new AbortController();
    const call = clientOf().get("/a", { signal: controller.signal });
    controller.abort();
    await expect(call).rejects.toMatchObject({ superseded: true, message: "Replaced by a newer request." });
  });

  it("uses the plain default timeout text", async () => {
    vi.stubGlobal("fetch", () => Promise.reject(abortError()));
    await expect(clientOf().get("/a", {})).rejects.toMatchObject({ message: "No answer after 0 s." });
  });
});

describe("readLaunchToken", () => {
  it("reads ?t= and removes only that parameter", () => {
    window.history.replaceState(null, "", "/ui/?t=abc&x=1");
    expect(readLaunchToken()).toBe("abc");
    expect(window.location.search).toBe("?x=1");
    window.history.replaceState(null, "", "/ui/?t=abc");
    expect(readLaunchToken({ param: "t" })).toBe("abc");
    expect(window.location.search).toBe("");
    expect(readLaunchToken()).toBe("");
  });

  it("reads #token, clears the hash and keeps it in sessionStorage for a reload", () => {
    window.history.replaceState(null, "", "/p?x=1#tok");
    expect(readLaunchToken({ source: "hash", storageKey: "k" })).toBe("tok");
    expect(window.location.hash).toBe("");
    expect(window.location.search).toBe("?x=1");
    expect(sessionStorage.getItem("k")).toBe("tok");
    expect(readLaunchToken({ source: "hash", storageKey: "k" })).toBe("tok");
    sessionStorage.clear();
    expect(readLaunchToken({ source: "hash", storageKey: "k" })).toBe("");
    expect(readLaunchToken({ source: "hash" })).toBe("");
  });
});
