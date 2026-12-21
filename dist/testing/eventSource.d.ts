/**
 * Stand-in for the browser EventSource: the test decides which events, errors and openings happen.
 * Use with `vi.stubGlobal("EventSource", FakeEventSource)`; `instances` lists every connection made.
 */
export declare class FakeEventSource {
    static readonly CONNECTING = 0;
    static readonly OPEN = 1;
    static readonly CLOSED = 2;
    static instances: FakeEventSource[];
    readonly url: string;
    readyState: number;
    onopen: ((event: Event) => void) | null;
    onerror: ((event: Event) => void) | null;
    private readonly listeners;
    constructor(url: string);
    addEventListener(type: string, listener: (event: MessageEvent<string>) => void): void;
    removeEventListener(type: string, listener: (event: MessageEvent<string>) => void): void;
    /** Delivers an event of `type` whose data is `data` as JSON, the way the app's server sends it. */
    emit(type: string, data: unknown): void;
    /** Marks the connection open and calls `onopen`. */
    open(): void;
    /** Simulates a connection error: the connection is closed and `onerror` is called. */
    fail(): void;
    close(): void;
    /** Forgets all instances; call between tests. */
    static reset(): void;
}
