/** Reads the token the program handed over in the address and removes it from the address bar (other query parameters stay). Empty text without a token. */
export function readLaunchToken(options = {}) {
    const { source = "query", param = "t", storageKey } = options;
    const stored = storageKey === undefined ? "" : (sessionStorage.getItem(storageKey) ?? "");
    const query = new URLSearchParams(window.location.search);
    const given = source === "hash" ? window.location.hash.slice(1) : (query.get(param) ?? "");
    const token = given || stored;
    if (given && storageKey !== undefined)
        sessionStorage.setItem(storageKey, token);
    if (source === "hash" && window.location.hash) {
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    else if (source === "query" && query.has(param)) {
        query.delete(param);
        const rest = query.toString();
        window.history.replaceState(null, "", window.location.pathname + (rest ? `?${rest}` : ""));
    }
    return token;
}
