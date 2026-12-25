import { act, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ActivityIndicator, activityModule, createActivitySink, taskSlow, taskStarted } from "../../../modules/activity/index.js";
import { createTestStore, libState, renderWithLibStore } from "../../../testing/index.js";

afterEach(() => {
  vi.useRealTimers();
});

describe("activity slice", () => {
  it("module exposes the slice under its key and the indicator", () => {
    expect(activityModule.reducerKey).toBe("activity");
    expect(Object.keys(activityModule.components)).toEqual(["ActivityIndicator"]);
  });

  it("marks only the task with the given id as slow", () => {
    const store = createTestStore();
    store.dispatch(taskStarted({ id: 1, label: "Plan", since: 0 }));
    store.dispatch(taskSlow(2));
    store.dispatch(taskSlow(1));
    expect(libState(store).activity.tasks).toEqual([{ id: 1, label: "Plan", since: 0, slow: true }]);
  });
});

describe("createActivitySink", () => {
  it("lists a promise task while it runs and removes it when it resolves", async () => {
    const store = createTestStore();
    const sink = createActivitySink(store.dispatch);
    let resolveWork: (value: string) => void = () => undefined;
    const work = new Promise<string>((resolve) => {
      resolveWork = resolve;
    });
    const tracked = sink.track("Plan wird geladen", work);
    expect(libState(store).activity.tasks).toEqual([
      { id: 1, label: "Plan wird geladen", since: expect.any(Number), slow: false },
    ]);
    resolveWork("fertig");
    await expect(tracked).resolves.toBe("fertig");
    expect(libState(store).activity.tasks).toEqual([]);
  });

  it("starts the work from a function and removes the task even when it fails", async () => {
    const store = createTestStore();
    const sink = createActivitySink(store.dispatch);
    const tracked = sink.track("Speichern", () => Promise.reject(new Error("offline")));
    expect(libState(store).activity.tasks).toHaveLength(1);
    await expect(tracked).rejects.toThrow("offline");
    expect(libState(store).activity.tasks).toEqual([]);
  });

  it("marks a task slow after slowAfterMs", () => {
    vi.useFakeTimers();
    const store = createTestStore();
    const sink = createActivitySink(store.dispatch, { slowAfterMs: 4000 });
    void sink.track("Datenbank", new Promise<void>(() => undefined));
    act(() => {
      vi.advanceTimersByTime(3999);
    });
    expect(libState(store).activity.tasks[0]?.slow).toBe(false);
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(libState(store).activity.tasks[0]?.slow).toBe(true);
  });

  it("shows a task only after hideBelowMs and never shows one that ends earlier", async () => {
    vi.useFakeTimers();
    const store = createTestStore();
    const sink = createActivitySink(store.dispatch, { hideBelowMs: 300 });
    let resolveWork: () => void = () => undefined;
    const slowWork = new Promise<void>((resolve) => {
      resolveWork = resolve;
    });
    const tracked = sink.track("Langsam", slowWork);
    expect(libState(store).activity.tasks).toEqual([]);
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(libState(store).activity.tasks).toHaveLength(1);
    resolveWork();
    await tracked;
    expect(libState(store).activity.tasks).toEqual([]);

    const dispatched: string[] = [];
    const quietSink = createActivitySink((action) => {
      dispatched.push(action.type);
      store.dispatch(action);
    }, { hideBelowMs: 300 });
    await quietSink.track("Schnell", Promise.resolve());
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(dispatched).toEqual(["activity/taskEnded"]);
  });
});

describe("ActivityIndicator", () => {
  it("renders nothing while no task runs", () => {
    const { container } = renderWithLibStore(<ActivityIndicator />);
    expect(container.firstChild).toBeNull();
  });

  it("names the newest task with its seconds", () => {
    const store = createTestStore();
    store.dispatch(taskStarted({ id: 1, label: "Plan", since: Date.now() - 2500 }));
    renderWithLibStore(<ActivityIndicator />, store);
    expect(screen.getByRole("status")).toHaveTextContent("Plan … 2 s");
    // only the ticking seconds are kept from screen readers
    expect(screen.getByRole("status").querySelector('[aria-hidden="true"]')?.textContent).toBe("2 s");
  });

  it("counts the other tasks and shows slow ones", () => {
    const store = createTestStore();
    store.dispatch(taskStarted({ id: 1, label: "Plan", since: Date.now() }));
    store.dispatch(taskStarted({ id: 2, label: "Speichern", since: Date.now() }));
    store.dispatch(taskSlow(2));
    renderWithLibStore(<ActivityIndicator />, store);
    expect(screen.getByRole("status")).toHaveTextContent("Speichern … 0 s (antwortet langsam) (+1 weitere)");
  });
});
