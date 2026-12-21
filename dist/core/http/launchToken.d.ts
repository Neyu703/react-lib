export interface LaunchTokenOptions {
    /** Where the program put the token into the address: `#<token>` (`hash`) or `?<param>=<token>` (`query`). Default `query`. */
    source?: "hash" | "query";
    /** Name of the query parameter; default `t`. */
    param?: string;
    /** With a key the token is kept in `sessionStorage`, so a reload of the page still finds it. */
    storageKey?: string;
}
/** Reads the token the program handed over in the address and removes it from the address bar (other query parameters stay). Empty text without a token. */
export declare function readLaunchToken(options?: LaunchTokenOptions): string;
