import { errorMessage } from "../../core/http/index.js";
import type { AuthApi, AuthApiOptions, AuthSession } from "./types.js";

async function readSession(response: Response, fallback: string): Promise<AuthSession> {
  if (!response.ok) throw new Error(await errorMessage(response, fallback));
  return (await response.json()) as AuthSession;
}

/** The REST client of `entra_auth.install_auth`; hand it to the lib with `configureReactLib({ authApi })`. */
export function createAuthApi(options: AuthApiOptions = {}): AuthApi {
  const basePath = options.basePath ?? "/api/auth";
  const post = (path: string): Promise<Response> =>
    fetch(`${basePath}/${path}`, { method: "POST", headers: options.headers?.() ?? {} });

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
