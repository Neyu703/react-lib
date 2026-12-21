/** The answer text of a failed response: `detail` or `error` of the JSON body, otherwise `<fallback> (<status>).`. */
export async function errorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const body = (await response.json()) as { detail?: unknown; error?: unknown };
    if (typeof body.detail === "string") return body.detail;
    if (typeof body.error === "string") return body.error;
  } catch {
    // No JSON answer: use the default text.
  }
  return `${fallback} (${response.status}).`;
}

/** A failed call of `createApiClient`: `status` is the HTTP status (null without an answer), `superseded` marks a call the app cancelled on purpose. */
export class ApiError extends Error {
  readonly status: number | null;
  readonly superseded: boolean;

  constructor(message: string, status: number | null = null, superseded = false) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.superseded = superseded;
  }
}
