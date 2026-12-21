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
export declare const DEFAULT_API_TEXTS: ApiTexts;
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
    activity?: {
        sink: () => ApiActivitySink;
        label: (path: string) => string | undefined;
    };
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
/**
 * The JSON client of a local program: token header, `{error}` or `{detail}` as the error text, optional time limit,
 * cancelling by the app, slow hint and activity reporting. Failed calls throw `ApiError`.
 */
export declare function createApiClient(options: ApiClientOptions): ApiClient;
