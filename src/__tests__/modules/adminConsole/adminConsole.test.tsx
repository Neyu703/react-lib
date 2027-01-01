import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ADMIN_ALL,
  ADMIN_TEXTS,
  adminConsoleModule,
  adminLogAppended,
  adminPanelPatched,
  adminSignedIn,
  createAdminConsole,
  matchesLogFilter,
  selectAdminPanel,
  useAdminPanel,
  type AdminApi,
  type AdminLogEntry,
  type AdminSession,
  type AdminStatus,
} from "../../../modules/adminConsole/index.js";
import { createTestStore, renderWithLibStore } from "../../../testing/index.js";

const session = (patch: Partial<AdminSession> = {}): AdminSession => ({
  account: "ann@x",
  user: "Ann",
  computer: "PC1",
  build: "1.2",
  buildClass: "newest",
  started: 100,
  lastSeen: 190,
  updating: false,
  ...patch,
});

const status = (patch: Partial<AdminStatus> = {}): AdminStatus => ({
  now: 200,
  started: 100,
  version: "1.0",
  environment: "prod",
  address: "10.0.0.1:80",
  database: "ok",
  requests: 7,
  lastRequest: "",
  sessions: [session()],
  ...patch,
});

const line = (patch: Partial<AdminLogEntry> = {}): AdminLogEntry => ({
  id: 1,
  time: "2026-12-21 10:00:01",
  level: "INFO",
  user: "Ann",
  request: "GET /x",
  build: "1.2",
  buildClass: "newest",
  text: "",
  ...patch,
});

const fakeApi = (): { [Key in keyof AdminApi]: ReturnType<typeof vi.fn> } & AdminApi => ({
  status: vi.fn(() => Promise.resolve(status())),
  log: vi.fn(() => Promise.resolve([])),
  message: vi.fn(() => Promise.resolve(["ann@x"])),
  requestUpdate: vi.fn(() => Promise.resolve()),
  updateServer: vi.fn(() =>
    Promise.resolve({ running: "1", offered: "2", available: true, started: true }),
  ),
});

const composer = vi.fn(
  (props: {
    label: string;
    busy: boolean;
    giphyKey?: string;
    onSend: (content: { text: string }) => Promise<boolean>;
  }) => (
    <button type="button" onClick={() => void props.onSend({ text: "hi" })}>
      {`send ${props.label} ${props.busy} ${props.giphyKey ?? "-"}`}
    </button>
  ),
);

const scrollIntoView = vi.fn();
let api: ReturnType<typeof fakeApi>;
beforeEach(() => {
  Element.prototype.scrollIntoView = scrollIntoView;
  api = fakeApi();
  localStorage.clear();
});
afterEach(() => vi.clearAllMocks());

const setup = (options: Partial<Parameters<typeof createAdminConsole>[0]> = {}) => {
  const admin = createAdminConsole({ api, senderStorageKey: "sender", ...options });
  return { admin, store: createTestStore() };
};

describe("slice", () => {
  it("is registered as a module and patches panels", () => {
    expect(adminConsoleModule.reducerKey).toBe("adminConsole");
    const store = createTestStore();
    expect(selectAdminPanel(store.getState(), "p").status).toBeNull();
    store.dispatch(adminPanelPatched({ panel: "p", patch: { busy: true } }));
    store.dispatch(adminPanelPatched({ panel: "p", patch: { result: "r" } }));
    expect(selectAdminPanel(store.getState(), "p")).toMatchObject({
      busy: true,
      result: "r",
      log: [],
    });
  });

  it("appends log lines, replaces idle groups, caps the list and ignores empty answers", () => {
    const store = createTestStore();
    store.dispatch(adminLogAppended({ panel: "p", entries: [], max: 3 }));
    expect(selectAdminPanel(store.getState(), "p").lastLogId).toBe(0);
    store.dispatch(
      adminLogAppended({
        panel: "p",
        entries: [line({ id: 1 }), line({ id: 2, group: 9, count: 1 })],
        max: 3,
      }),
    );
    store.dispatch(
      adminLogAppended({
        panel: "p",
        entries: [line({ id: 3, group: 9, count: 2 }), line({ id: 4 })],
        max: 3,
      }),
    );
    const panel = selectAdminPanel(store.getState(), "p");
    expect(panel.lastLogId).toBe(4);
    expect(panel.log.map((entry) => entry.id)).toEqual([1, 3, 4]);
    store.dispatch(adminLogAppended({ panel: "p", entries: [line({ id: 5 })], max: 3 }));
    expect(selectAdminPanel(store.getState(), "p").log.map((entry) => entry.id)).toEqual([3, 4, 5]);
  });

  it("drops lines it already has, so overlapping reads show no line twice", () => {
    const store = createTestStore();
    const entries = [line({ id: 1 }), line({ id: 2 })];
    store.dispatch(adminLogAppended({ panel: "p", entries, max: 10 }));
    store.dispatch(adminLogAppended({ panel: "p", entries, max: 10 }));
    store.dispatch(adminLogAppended({ panel: "p", entries: [...entries, line({ id: 3 })], max: 10 }));
    expect(selectAdminPanel(store.getState(), "p").log.map((entry) => entry.id)).toEqual([1, 2, 3]);
  });

  it("clears the sign-in need of every panel", () => {
    const store = createTestStore();
    store.dispatch(adminPanelPatched({ panel: "a", patch: { needsLogin: true, error: "x" } }));
    store.dispatch(adminSignedIn());
    expect(selectAdminPanel(store.getState(), "a")).toMatchObject({ needsLogin: false, error: "" });
  });
});

describe("texts and filter", () => {
  it("formats durations and phrases in both languages", () => {
    const { en, de } = ADMIN_TEXTS;
    expect(en.duration(90061)).toBe("1 d 1 h 1 min 1 s");
    expect(de.duration(90061)).toBe("1 Tag 1 Std 1 Min 1 Sek");
    expect(de.duration(172800 + 5)).toBe("2 Tage 0 Std 0 Min 5 Sek");
    expect(de.duration(-5)).toBe("0 Sek");
    expect(en.updateRequested("")).toBe("Update requested from all.");
    expect(en.updateRequested("a")).toBe("Update requested from a.");
    expect(de.updateRequested("")).toBe("Update bei allen angefordert.");
    expect(de.updateRequested("a")).toBe("Update bei a angefordert.");
    const result = { running: "1", offered: "2", available: true, started: false };
    expect(en.serverUpdate(result)).toBe("The API is up to date (1).");
    expect(en.serverUpdate({ ...result, started: true })).toContain("Update to 2 started");
    expect(de.serverUpdate(result)).toBe("Die API ist aktuell (1).");
    expect(de.serverUpdate({ ...result, started: true })).toContain("Update auf 2 gestartet");
    expect(en.sendFailed("boom")).toBe("boom");
    expect(de.sendFailed("boom")).toBe("Nachricht konnte nicht gesendet werden. (boom)");
    expect(en.delivered(["a", "b"])).toBe("Delivered to: a, b");
    expect(de.delivered(["a"])).toBe("Zugestellt an: a");
    expect(en.notReachable("x")).toBe("Not reachable: x");
    expect(de.notReachable("x")).toBe("Keine Verbindung zur API: x");
    expect(en.sessionsTitle(2)).toContain("(2)");
    expect(de.sessionsTitle(2)).toContain("(2)");
    expect(en.versionLine("e", "1")).toBe("e, version 1");
    expect(de.versionLine("e", "1")).toBe("e, Version 1");
    expect(en.seenAgo("5 s")).toBe("5 s ago");
    expect(de.seenAgo("5 s")).toBe("vor 5 s");
    expect(en.idleSince("5 s")).toBe("since 5 s");
    expect(de.idleSince("5 s")).toBe("seit 5 s");
    expect(en.disconnected("a")).toBe("a (disconnected)");
    expect(de.disconnected("a")).toBe("a (nicht verbunden)");
    expect(en.requestUpdateConfirm("x")).toContain("x");
    expect(de.requestUpdateConfirm("x")).toContain("x");
  });

  it("filters by level and by text over user, request, text and build", () => {
    const warning = line({ level: "WARNING", text: "disk" });
    expect(matchesLogFilter(line(), "", "warnings")).toBe(false);
    expect(matchesLogFilter(line({ level: "ERROR" }), "", "warnings")).toBe(true);
    expect(matchesLogFilter(warning, " DISK ", "all")).toBe(true);
    expect(matchesLogFilter(warning, "ann", "all")).toBe(true);
    expect(matchesLogFilter(warning, "nothing", "all")).toBe(false);
  });
});

describe("thunks", () => {
  it("loads the status and log, and shows failures once", async () => {
    const { admin, store } = setup();
    api.log.mockResolvedValue([line({ id: 5 })]);
    await store.dispatch(admin.loadPanel("p") as never);
    expect(selectAdminPanel(store.getState(), "p")).toMatchObject({
      status: status(),
      lastLogId: 5,
      error: "",
    });
    await store.dispatch(admin.loadLog("p") as never);
    expect(api.log).toHaveBeenLastCalledWith("p", 5);
    api.status.mockRejectedValue(new Error("down"));
    await store.dispatch(admin.loadStatus("p") as never);
    expect(selectAdminPanel(store.getState(), "p")).toMatchObject({
      error: "down",
      needsLogin: false,
    });
    api.log.mockClear();
    await store.dispatch(admin.loadPanel("p") as never);
    expect(api.log).not.toHaveBeenCalled();
  });

  it("shares a load that is still running instead of asking the server again", async () => {
    const { admin, store } = setup();
    let release: (value: AdminLogEntry[]) => void = () => undefined;
    api.log.mockReturnValue(new Promise<AdminLogEntry[]>((resolve) => (release = resolve)));
    const first = store.dispatch(admin.loadPanel("p") as never) as Promise<void>;
    const second = store.dispatch(admin.loadPanel("p") as never) as Promise<void>;
    const logs = Promise.all([
      store.dispatch(admin.loadLog("p") as never),
      store.dispatch(admin.loadLog("p") as never),
      store.dispatch(admin.loadStatus("p") as never),
      store.dispatch(admin.loadStatus("p") as never),
    ]);
    await vi.waitFor(() => expect(api.log).toHaveBeenCalledTimes(2));
    release([line({ id: 1 })]);
    await Promise.all([first, second, logs]);
    expect(api.status).toHaveBeenCalledTimes(2);
    expect(api.log).toHaveBeenCalledTimes(2);
    expect(selectAdminPanel(store.getState(), "p").log).toHaveLength(1);
    await store.dispatch(admin.loadStatus("p") as never);
    expect(api.status).toHaveBeenCalledTimes(3);
  });

  it("marks a missing sign-in and lets signedIn clear it", async () => {
    const { admin, store } = setup({ needsLogin: (message) => message === "Sign-in needed." });
    api.status.mockRejectedValue(new Error("Sign-in needed."));
    await store.dispatch(admin.loadStatus("p") as never);
    expect(selectAdminPanel(store.getState(), "p").needsLogin).toBe(true);
    store.dispatch(admin.signedIn());
    expect(selectAdminPanel(store.getState(), "p")).toMatchObject({ needsLogin: false, error: "" });
  });

  it("sends messages and reports who got them", async () => {
    const { admin, store } = setup({ locale: "de" });
    expect(
      await store.dispatch(admin.sendMessage("p", "ann@x", { text: "hi" }, "Boss") as never),
    ).toBe(true);
    expect(api.message).toHaveBeenCalledWith("p", "ann@x", { text: "hi", sender: "Boss" });
    expect(selectAdminPanel(store.getState(), "p").result).toBe("Zugestellt an: ann@x");
    api.message.mockResolvedValue([]);
    expect(await store.dispatch(admin.sendMessage("p", "", { text: "hi" }, "") as never)).toBe(
      false,
    );
    expect(selectAdminPanel(store.getState(), "p").result).toBe(ADMIN_TEXTS.de.nobodyReached);
    api.message.mockRejectedValue(new Error("zu groß"));
    expect(await store.dispatch(admin.sendMessage("p", "", { text: "hi" }, "") as never)).toBe(
      false,
    );
    expect(selectAdminPanel(store.getState(), "p")).toMatchObject({
      busy: false,
      error: "Nachricht konnte nicht gesendet werden. (zu groß)",
    });
  });

  it("requests updates and updates the server", async () => {
    const { admin, store } = setup();
    await store.dispatch(admin.requestUpdate("p", "ann@x") as never);
    expect(api.requestUpdate).toHaveBeenCalledWith("p", "ann@x");
    expect(selectAdminPanel(store.getState(), "p").result).toBe("Update requested from ann@x.");
    await store.dispatch(admin.updateServer("p") as never);
    expect(selectAdminPanel(store.getState(), "p").result).toBe(
      "Update to 2 started: the API restarts.",
    );
    api.updateServer.mockRejectedValue(new Error("no"));
    await store.dispatch(admin.updateServer("p") as never);
    expect(selectAdminPanel(store.getState(), "p")).toMatchObject({ error: "no", result: "" });
  });

  it("lets the app override single texts", async () => {
    const { admin, store } = setup({ texts: { updateRequested: () => "custom" } });
    await store.dispatch(admin.requestUpdate("p", "") as never);
    expect(selectAdminPanel(store.getState(), "p").result).toBe("custom");
  });
});

describe("AdminConsole", () => {
  const show = (
    store = createTestStore(),
    options: Partial<Parameters<typeof createAdminConsole>[0]> = {},
    withLog = false,
  ) => {
    const { AdminConsole, AdminLog } = createAdminConsole({
      api,
      senderStorageKey: "sender",
      ...options,
    });
    return renderWithLibStore(
      <AdminConsole panel="p" composer={composer} actionsHeading={<h2>Heading</h2>}>
        {withLog ? <AdminLog panel="p" canClear /> : null}
      </AdminConsole>,
      store,
    );
  };
  const patch = (
    store: ReturnType<typeof createTestStore>,
    change: Parameters<typeof adminPanelPatched>[0]["patch"],
  ) =>
    act(() => {
      store.dispatch(adminPanelPatched({ panel: "p", patch: change }));
    });

  it("shows loading, the error or nothing while the status is unknown", () => {
    const store = createTestStore();
    const view = show(store);
    expect(screen.getByRole("status")).toHaveTextContent("Loading …");
    patch(store, { error: "offline" });
    expect(screen.getByText("Not reachable: offline")).toBeInTheDocument();
    patch(store, { needsLogin: true });
    expect(screen.queryByText(/offline/)).not.toBeInTheDocument();
    view.unmount();
  });

  it("shows status, sessions and the error beside a known status", () => {
    const store = createTestStore();
    patch(store, {
      status: status({
        lastRequest: "GET /",
        sessions: [
          session({ updating: true, idleSince: 150 }),
          session({ account: "bob@x", user: "Bob", build: "" }),
        ],
      }),
      error: "late",
    });
    show(store);
    expect(screen.getByText("prod, version 1.0")).toBeInTheDocument();
    expect(screen.getAllByText("1 min 40 s").length).toBeGreaterThan(0);
    expect(screen.getByText("GET /")).toBeInTheDocument();
    expect(screen.getByText("Not reachable: late")).toBeInTheDocument();
    expect(screen.getByText("Connected instances (2)")).toBeInTheDocument();
    expect(screen.getByText("since 50 s")).toBeInTheDocument();
    expect(screen.getByText(/\(updating …\)/)).toBeInTheDocument();
    expect(screen.getAllByText("-", { selector: "td" })).toHaveLength(2);
    expect(screen.getByText("Heading")).toBeInTheDocument();
  });

  it("hides the idle column without idle data, shows 'none yet' and an empty list", () => {
    const store = createTestStore();
    patch(store, { status: status({ sessions: [session()] }) });
    show(store);
    expect(screen.queryByText("Idle")).not.toBeInTheDocument();
    expect(screen.getByText("none yet")).toBeInTheDocument();
  });

  it("tells when no instance is connected", () => {
    const store = createTestStore();
    patch(store, { status: status({ sessions: [] }) });
    show(store);
    expect(screen.getByText("No instance connected.")).toBeInTheDocument();
  });

  it("picks the target by row or select and labels a disconnected one", () => {
    const store = createTestStore();
    patch(store, {
      status: status({
        sessions: [session(), session({ account: "bob@x", computer: "PC2", user: "Bob" })],
      }),
    });
    show(store);
    expect(composer).toHaveBeenLastCalledWith(expect.objectContaining({ label: "all instances" }));
    fireEvent.click(screen.getByText("Bob"));
    expect(screen.getByRole("combobox", { name: "To" })).toHaveValue("bob@x");
    fireEvent.change(screen.getByRole("combobox", { name: "To" }), { target: { value: "ann@x" } });
    expect(composer).toHaveBeenLastCalledWith(expect.objectContaining({ label: "ann@x" }));
    patch(store, { status: status({ sessions: [] }) });
    expect(screen.getByRole("option", { name: "ann@x (disconnected)" })).toBeDisabled();
  });

  it("sends with the trimmed sender, stores it and passes the giphy key", async () => {
    localStorage.setItem("sender", "old");
    const store = createTestStore();
    patch(store, { status: status({ giphy_key: "key" }) });
    show(store);
    expect(screen.getByLabelText("Sender")).toHaveValue("old");
    fireEvent.change(screen.getByLabelText("Sender"), { target: { value: " Boss " } });
    fireEvent.click(screen.getByRole("button", { name: "send all instances false key" }));
    await waitFor(() =>
      expect(api.message).toHaveBeenCalledWith("p", "", { text: "hi", sender: "Boss" }),
    );
    expect(localStorage.getItem("sender")).toBe("Boss");
    await waitFor(() => expect(screen.getByText("Delivered to: ann@x")).toHaveAttribute("role", "status"));
  });

  it("asks before updating and runs the confirmed action", async () => {
    const store = createTestStore();
    patch(store, { status: status(), error: "" });
    show(store);
    fireEvent.click(screen.getByRole("button", { name: "Request update" }));
    expect(screen.getByText("Ask all instances to update?")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(api.requestUpdate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Request update" }));
    fireEvent.click(screen.getByRole("button", { name: "Yes" }));
    await waitFor(() => expect(api.requestUpdate).toHaveBeenCalledWith("p", ""));
    fireEvent.click(screen.getByRole("button", { name: "Update API" }));
    expect(screen.getByText(/It restarts/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Yes" }));
    await waitFor(() => expect(api.updateServer).toHaveBeenCalledWith("p"));
    patch(store, { error: "failed" });
    await waitFor(() => expect(screen.getAllByRole("alert").length).toBeGreaterThan(0));
  });

  it("shows the log with filters, pause, clear, requests and idle groups", () => {
    const store = createTestStore();
    patch(store, { status: status() });
    store.dispatch(
      adminLogAppended({
        panel: "p",
        max: 10,
        entries: [
          line({ id: 1 }),
          line({
            id: 2,
            request: "",
            text: "disk full",
            level: "WARNING",
            buildClass: "",
            build: "",
          }),
          line({ id: 3, request: "", text: "idle", group: 4, count: 3 }),
          line({ id: 4, user: "Zed", build: "", buildClass: "" }),
        ],
      }),
    );
    show(store, {}, true);
    expect(screen.getByText("4 / 4")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Log" })).toHaveAttribute("tabindex", "0");
    expect(screen.getByText("[Build 1.2]")).toBeInTheDocument();
    expect(screen.getByText("idle x3")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("combobox", { name: "Level" }), {
      target: { value: "warnings" },
    });
    expect(screen.getByText("1 / 4")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("combobox", { name: "Level" }), { target: { value: "all" } });
    fireEvent.change(screen.getByRole("searchbox", { name: "Filter" }), {
      target: { value: "disk" },
    });
    expect(screen.getByText("1 / 4")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("switch", { name: "Pause" }));
    expect(selectAdminPanel(store.getState(), "p").paused).toBe(true);
    patch(store, { error: "late" });
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.getByText("0 / 0")).toBeInTheDocument();
  });

  it("scrolls only the log lines to their end, not while paused", () => {
    const height = vi.spyOn(Element.prototype, "scrollHeight", "get").mockReturnValue(500);
    const store = createTestStore();
    patch(store, { status: status(), log: [line()] });
    const { AdminLog } = createAdminConsole({ api, senderStorageKey: "sender" });
    renderWithLibStore(<AdminLog panel="p" />, store);
    const lines = screen.getByRole("region", { name: "Log" });
    expect(lines.scrollTop).toBe(500);
    expect(scrollIntoView).not.toHaveBeenCalled();
    lines.scrollTop = 10;
    patch(store, { paused: true });
    patch(store, { log: [line(), line({ id: 2 })] });
    expect(lines.scrollTop).toBe(10);
    expect(screen.queryByRole("button", { name: "Clear" })).not.toBeInTheDocument();
    height.mockRestore();
  });

  it("selects a session with a button and names the build state", () => {
    const store = createTestStore();
    patch(store, {
      status: status({
        sessions: [
          session(),
          session({ account: "bob@x", user: "Bob", buildClass: "unknown", computer: "PC2" }),
        ],
      }),
    });
    show(store);
    const pick = screen.getByRole("button", { name: "Ann" });
    expect(pick).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(pick);
    expect(pick).toHaveAttribute("aria-pressed", "true");
    expect(document.querySelectorAll(".admin-build-state")).toHaveLength(1);
    expect(screen.getByText("From")).toBeInTheDocument();
  });

  it("does not repeat the prefix of a connection error and translates the build states", () => {
    const { en, de } = ADMIN_TEXTS;
    expect(en.notReachable("Not reachable: timeout")).toBe("Not reachable: timeout");
    expect(de.notReachable("Keine Verbindung zur API: x")).toBe("Keine Verbindung zur API: x");
    expect(en.buildState("stale")).toBe("stale");
    expect(de.buildState("stale")).toBe("veraltet");
  });

  it("hands an app the whole panel of one server", () => {
    function Probe() {
      return <span>{useAdminPanel("main").level}</span>;
    }
    const store = renderWithLibStore(<Probe />).store;
    expect(screen.getByText("all")).toBeInTheDocument();
    act(() => void store.dispatch(adminPanelPatched({ panel: "main", patch: { level: "warnings" } })));
    expect(screen.getByText("warnings")).toBeInTheDocument();
  });
});
