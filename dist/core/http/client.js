import { ApiError } from "./errors.js";
export const DEFAULT_API_TEXTS = {
    superseded: "Replaced by a newer request.",
    timeout: (timeoutMs) => `No answer after ${timeoutMs / 1000} s.`,
    status: (status) => `Error ${status}`,
    notJson: "The answer is not JSON.",
};
const read = (value) => typeof value === "function" ? value() : value;
/**
 * The JSON client of a local program: token header, `{error}` or `{detail}` as the error text, optional time limit,
 * cancelling by the app, slow hint and activity reporting. Failed calls throw `ApiError`.
 */
export function createApiClient(options) {
    const texts = { ...DEFAULT_API_TEXTS, ...options.texts };
    async function request(method, path, body, watch) {
        const headers = {};
        const token = read(options.token);
        if (token)
            headers[options.tokenHeader] = token;
        const init = { method, headers };
        if (body !== undefined) {
            headers["Content-Type"] = "application/json";
            init.body = JSON.stringify(body);
        }
        const label = options.activity?.label(path.replace(/\?.*/, ""));
        const sink = options.activity?.sink();
        const activityId = label !== undefined && sink ? sink.begin(label) : null;
        let slowTimer;
        let limitTimer;
        let superseded = false;
        const controller = new AbortController();
        const onAbort = () => {
            superseded = true;
            controller.abort();
        };
        if (watch) {
            init.signal = controller.signal;
            if (watch.onSlow)
                slowTimer = setTimeout(watch.onSlow, options.slowAfterMs ?? 4000);
            if (options.timeoutMs !== undefined)
                limitTimer = setTimeout(() => controller.abort(), options.timeoutMs);
            watch.signal?.addEventListener("abort", onAbort);
        }
        try {
            const response = await fetch(read(options.baseUrl ?? "") + path, init);
            let data = null;
            try {
                data = (await response.json());
            }
            catch {
                if (options.nonJson === "tolerate")
                    data = {};
            }
            if (response.status === 401)
                options.onUnauthorized?.();
            if (!response.ok) {
                const message = [data?.error, data?.detail].find((text) => typeof text === "string" && text !== "");
                throw new ApiError(message ?? texts.status(response.status), response.status);
            }
            if (data === null)
                throw new ApiError(texts.notJson, response.status);
            return data;
        }
        catch (error) {
            if (error instanceof ApiError)
                throw error;
            if (error instanceof DOMException && error.name === "AbortError") {
                if (superseded)
                    throw new ApiError(texts.superseded, null, true);
                throw new ApiError(texts.timeout(options.timeoutMs ?? 0));
            }
            if (texts.offline !== undefined)
                throw new ApiError(texts.offline);
            throw error;
        }
        finally {
            clearTimeout(slowTimer);
            clearTimeout(limitTimer);
            watch?.signal?.removeEventListener("abort", onAbort);
            if (activityId !== null && sink)
                sink.end(activityId);
        }
    }
    return {
        request,
        get: (path, watch) => request("GET", path, undefined, watch),
        post: (path, body, watch) => request("POST", path, body, watch),
        put: (path, body, watch) => request("PUT", path, body, watch),
    };
}
