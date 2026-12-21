import { errorMessage } from "../../core/http/index.js";
/** The REST client of `sso_auth.install_auth`; hand it to the lib with `configureReactLib({ authApi })`. */
export function createAuthApi(options = {}) {
    const basePath = options.basePath ?? "/api/auth";
    const post = (path) => fetch(`${basePath}/${path}`, { method: "POST", headers: options.headers?.() ?? {} });
    return {
        async loadSession(signal) {
            const response = await fetch(`${basePath}/session`, signal === undefined ? {} : { signal });
            if (!response.ok) {
                throw new Error(await errorMessage(response, "Anmeldestatus konnte nicht geladen werden"));
            }
            return (await response.json());
        },
        async signIn() {
            const response = await post("login");
            if (!response.ok)
                throw new Error(await errorMessage(response, "Anmeldung fehlgeschlagen"));
            return (await response.json());
        },
        async signOut() {
            await post("logout");
        },
    };
}
