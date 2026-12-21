/** The answer text of a failed response: `detail` or `error` of the JSON body, otherwise `<fallback> (<status>).`. */
export declare function errorMessage(response: Response, fallback: string): Promise<string>;
/** A failed call of `createApiClient`: `status` is the HTTP status (null without an answer), `superseded` marks a call the app cancelled on purpose. */
export declare class ApiError extends Error {
    readonly status: number | null;
    readonly superseded: boolean;
    constructor(message: string, status?: number | null, superseded?: boolean);
}
