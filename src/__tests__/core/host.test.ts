import { describe, expect, it, vi } from "vitest";
import { configureReactLib, reactLibHandlers } from "../../core/index.js";

describe("host handlers", () => {
  it("are harmless until the app configures them", async () => {
    const handlers = reactLibHandlers();
    await expect(handlers.saveDialogBox("a", { x: 0, y: 0 })).resolves.toBeUndefined();
    await expect(handlers.loadCustomColors()).resolves.toEqual([]);
    await expect(handlers.saveCustomColors(["#000000"])).resolves.toEqual(["#000000"]);
    await expect(handlers.startUpdate()).resolves.toEqual({ state: "failed", message: "" });
    expect(handlers.openTab("plan")).toBeUndefined();
    expect(handlers.autoCloseChanged(true)).toBeUndefined();
  });

  it("replace only what is given and fall back to the defaults for the rest", async () => {
    const openTab = vi.fn();
    configureReactLib({ openTab });
    reactLibHandlers().openTab("plan");
    expect(openTab).toHaveBeenCalledWith("plan");
    await expect(reactLibHandlers().loadCustomColors()).resolves.toEqual([]);
  });

  it("a second call replaces the whole first configuration, not only single handlers", () => {
    const openTab = vi.fn();
    const autoCloseChanged = vi.fn();
    configureReactLib({ openTab });
    configureReactLib({ autoCloseChanged });
    reactLibHandlers().openTab("plan");
    reactLibHandlers().autoCloseChanged(true);
    expect(openTab).not.toHaveBeenCalled();
    expect(autoCloseChanged).toHaveBeenCalledWith(true);
  });

  it("names only the required handlers that are missing, once per call, and still configures the rest", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const openTab = vi.fn();
    configureReactLib({ openTab }, { requires: ["openTab", "saveDialogBox", "autoCloseChanged"] });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]?.[0]).toContain("saveDialogBox, autoCloseChanged");
    expect(warn.mock.calls[0]?.[0]).not.toContain("openTab");
    reactLibHandlers().openTab("plan");
    expect(openTab).toHaveBeenCalledWith("plan");
    configureReactLib({ openTab }, { requires: ["openTab"] });
    configureReactLib({ openTab });
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });
});
