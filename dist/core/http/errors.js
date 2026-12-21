/** The answer text of a failed response: `detail` or `error` of the JSON body, otherwise `<fallback> (<status>).`. */
export async function errorMessage(response, fallback) {
    try {
        const body = (await response.json());
        if (typeof body.detail === "string")
            return body.detail;
        if (typeof body.error === "string")
            return body.error;
    }
    catch {
        // No JSON answer: use the default text.
    }
    return `${fallback} (${response.status}).`;
}
/** A failed call of `createApiClient`: `status` is the HTTP status (null without an answer), `superseded` marks a call the app cancelled on purpose. */
export class ApiError extends Error {
    status;
    superseded;
    constructor(message, status = null, superseded = false) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.superseded = superseded;
    }
}
