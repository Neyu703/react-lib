import { ApiError } from "./errors.js";

export interface ApiTexts {
  /** The call was cancelled by the app (`Watch.signal`). */
  superseded: string;
  /** The time limit ran out; gets the limit in milliseconds. */
  timeout: (timeoutMs: number) => string;
  /** No answer at all (program closed or restarted). Left out: the original network error is thrown as it is. */
  offline?: string;
  /** The answer has no message of its own; gets the HTTP status. */
  status: (status: number) => string;
  /** The answer is no JSON although it should be (`nonJson: "throw"`). */
  notJson: string;
}

export const DEFAULT_API_TEXTS: ApiTexts = {
  superseded: "Replaced by a newer request.",
  timeout: (timeoutMs) => `No answer after ${timeoutMs / 1000} s.`,
  status: (status) => `Error ${status}`,
  notJson: "The answer is not JSON.",
};

/** Optional per-call extras: `onSlow` fires after `slowAfterMs`, `signal` cancels the call as "superseded". */
export interface Watch {
  onSlow?: () => void;
  signal?: AbortSignal;
}

/** Status-bar bookkeeping of running calls: `begin` returns an id for `end`. */
export interface ApiActivitySink {
  begin: (label: string) => number;
  end: (id: number) => void;
}

export interface ApiClientOptions {
  /** Name of the header that carries the token, e.g. `X-Token`. */
  tokenHeader: string;
  /** The token, or a function that reads it at call time. An empty token sends no header. */
  token: string | (() => string);
  /** Prefix of every path, e.g. `/api/instances/main`; a function is read per call. Default none. */
  baseUrl?: string | (() => string);
  /** Called with every 401 answer before the error is thrown. */
  onUnauthorized?: () => void;
  /** Time limit in milliseconds for calls that pass a `watch`; default none. */
  timeoutMs?: number;
  /** Milliseconds until `watch.onSlow` fires; default 4000. */
  slowAfterMs?: number;
  /** Reports running calls whose path has a label (query string ignored). */
  activity?: { sink: () => ApiActivitySink; label: (path: string) => string | undefined };
  /** `throw`: an unreadable answer is an `ApiError` (default); `tolerate`: it counts as an empty object. */
  nonJson?: "throw" | "tolerate";
  texts?: Partial<ApiTexts>;
}

export interface ApiClient {
  request: <T>(method: string, path: string, body?: unknown, watch?: Watch) => Promise<T>;
  get: <T>(path: string, watch?: Watch) => Promise<T>;
  post: <T>(path: string, body?: unknown, watch?: Watch) => Promise<T>;
  put: <T>(path: string, body?: unknown, watch?: Watch) => Promise<T>;
}

const read = <T,>(value: T | (() => T)): T =>
  typeof value === "function" ? (value as () => T)() : value;

/**
 * The JSON client of a local program: token header, `{error}` or `{detail}` as the error text, optional time limit,
 * cancelling by the app, slow hint and activity reporting. Failed calls throw `ApiError`.
 */
export function createApiClient(options: ApiClientOptions): ApiClient {
  const texts: ApiTexts = { ...DEFAULT_API_TEXTS, ...options.texts };

  async function request<T>(
    method: string,
    path: string,
    body?: unknown,
    watch?: Watch,
  ): Promise<T> {
    const headers: Record<string, string> = {};
    const token = read(options.token);
    if (token) headers[options.tokenHeader] = token;
    const init: RequestInit = { method, headers };
    if (body !== undefined) {
      headers["Content-Type"] = "application/json";
      init.body = JSON.stringify(body);
    }
    const label = options.activity?.label(path.replace(/\?.*/, ""));
    const sink = options.activity?.sink();
    const activityId = label !== undefined && sink ? sink.begin(label) : null;
    let slowTimer: ReturnType<typeof setTimeout> | undefined;
    let limitTimer: ReturnType<typeof setTimeout> | undefined;
    let superseded = false;
    const controller = new AbortController();
    const onAbort = (): void => {
      superseded = true;
      controller.abort();
    };
    if (watch) {
      init.signal = controller.signal;
      if (watch.onSlow) slowTimer = setTimeout(watch.onSlow, options.slowAfterMs ?? 4000);
      if (options.timeoutMs !== undefined)
        limitTimer = setTimeout(() => controller.abort(), options.timeoutMs);
      watch.signal?.addEventListener("abort", onAbort);
    }
    try {
      const response = await fetch(read(options.baseUrl ?? "") + path, init);
      let data: { error?: unknown; detail?: unknown } | null = null;
      try {
        data = (await response.json()) as typeof data;
      } catch {
        if (options.nonJson === "tolerate") data = {};
      }
      if (response.status === 401) options.onUnauthorized?.();
      if (!response.ok) {
        const message = [data?.error, data?.detail].find(
          (text): text is string => typeof text === "string" && text !== "",
        );
        throw new ApiError(message ?? texts.status(response.status), response.status);
      }
      if (data === null) throw new ApiError(texts.notJson, response.status);
      return data as T;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (error instanceof DOMException && error.name === "AbortError") {
        if (superseded) throw new ApiError(texts.superseded, null, true);
        throw new ApiError(texts.timeout(options.timeoutMs ?? 0));
      }
      if (texts.offline !== undefined) throw new ApiError(texts.offline);
      throw error;
    } finally {
      clearTimeout(slowTimer);
      clearTimeout(limitTimer);
      watch?.signal?.removeEventListener("abort", onAbort);
      if (activityId !== null && sink) sink.end(activityId);
    }
  }

  return {
    request,
    get: (path, watch) => request("GET", path, undefined, watch),
    post: (path, body, watch) => request("POST", path, body, watch),
    put: (path, body, watch) => request("PUT", path, body, watch),
  };
}
