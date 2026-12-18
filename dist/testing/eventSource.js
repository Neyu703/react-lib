/**
 * Stand-in for the browser EventSource: the test decides which events, errors and openings happen.
 * Use with `vi.stubGlobal("EventSource", FakeEventSource)`; `instances` lists every connection made.
 */
export class FakeEventSource {
    static CONNECTING = 0;
    static OPEN = 1;
    static CLOSED = 2;
    static instances = [];
    url;
    readyState = FakeEventSource.CONNECTING;
    onopen = null;
    onerror = null;
    listeners = new Map();
    constructor(url) {
        this.url = url;
        FakeEventSource.instances.push(this);
    }
    addEventListener(type, listener) {
        const listenersOfType = this.listeners.get(type) ?? new Set();
        listenersOfType.add(listener);
        this.listeners.set(type, listenersOfType);
    }
    removeEventListener(type, listener) {
        this.listeners.get(type)?.delete(listener);
    }
    /** Delivers an event of `type` whose data is `data` as JSON, the way the app's server sends it. */
    emit(type, data) {
        const event = new MessageEvent(type, { data: JSON.stringify(data) });
        this.listeners.get(type)?.forEach((listener) => listener(event));
    }
    /** Marks the connection open and calls `onopen`. */
    open() {
        this.readyState = FakeEventSource.OPEN;
        this.onopen?.(new Event("open"));
    }
    /** Simulates a connection error: the connection is closed and `onerror` is called. */
    fail() {
        this.readyState = FakeEventSource.CLOSED;
        this.onerror?.(new Event("error"));
    }
    close() {
        this.readyState = FakeEventSource.CLOSED;
    }
    /** Forgets all instances; call between tests. */
    static reset() {
        FakeEventSource.instances = [];
    }
}
