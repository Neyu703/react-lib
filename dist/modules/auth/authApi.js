import { errorMessage } from "../../core/http/index.js";
async function readSession(response, fallback) {
    if (!response.ok)
        throw new Error(await errorMessage(response, fallback));
    return (await response.json());
}
/** The REST client of `entra_auth.install_auth`; hand it to the lib with `configureReactLib({ authApi })`. */
export function createAuthApi(options = {}) {
    const basePath = options.basePath ?? "/api/auth";
    const post = (path) => fetch(`${basePath}/${path}`, { method: "POST", headers: options.headers?.() ?? {} });
    return {
        async loadSession(signal) {
            const response = await fetch(`${basePath}/session`, signal === undefined ? {} : { signal });
            return readSession(response, "Anmeldestatus konnte nicht geladen werden");
        },
        async signIn() {
            return readSession(await post("login"), "Anmeldung fehlgeschlagen");
        },
        async signOut() {
            await post("logout");
        },
    };
}
