/**
 * Stand-in for the browser EventSource: the test decides which events, errors and openings happen.
 * Use with `vi.stubGlobal("EventSource", FakeEventSource)`; `instances` lists every connection made.
 */
export class FakeEventSource {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSED = 2;
  static instances: FakeEventSource[] = [];

  readonly url: string;
  readyState: number = FakeEventSource.CONNECTING;
  onopen: ((event: Event) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  private readonly listeners = new Map<string, Set<(event: MessageEvent<string>) => void>>();

  constructor(url: string) {
    this.url = url;
    FakeEventSource.instances.push(this);
  }

  addEventListener(type: string, listener: (event: MessageEvent<string>) => void): void {
    const listenersOfType = this.listeners.get(type) ?? new Set();
    listenersOfType.add(listener);
    this.listeners.set(type, listenersOfType);
  }

  removeEventListener(type: string, listener: (event: MessageEvent<string>) => void): void {
    this.listeners.get(type)?.delete(listener);
  }

  /** Delivers an event of `type` whose data is `data` as JSON, the way the app's server sends it. */
  emit(type: string, data: unknown): void {
    const event = new MessageEvent<string>(type, { data: JSON.stringify(data) });
    this.listeners.get(type)?.forEach((listener) => listener(event));
  }

  /** Marks the connection open and calls `onopen`. */
  open(): void {
    this.readyState = FakeEventSource.OPEN;
    this.onopen?.(new Event("open"));
  }

  /** Simulates a connection error: the connection is closed and `onerror` is called. */
  fail(): void {
    this.readyState = FakeEventSource.CLOSED;
    this.onerror?.(new Event("error"));
  }

  close(): void {
    this.readyState = FakeEventSource.CLOSED;
  }

  /** Forgets all instances; call between tests. */
  static reset(): void {
    FakeEventSource.instances = [];
  }
}
