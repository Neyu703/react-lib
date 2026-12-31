// Shared by the fx-*.test.tsx files.
import { act, fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";

export const reduce = (value: boolean): void => {
  document.documentElement.dataset.motion = value ? "off" : "on";
};

export const visible = (container: HTMLElement): string => container.querySelector("[aria-hidden='true']")!.textContent!;

export const pointer = (element: Element, type: string, init: { x?: number; y?: number; kind?: string } = {}): void => {
  const event = new MouseEvent(type, { bubbles: true, clientX: init.x ?? 0, clientY: init.y ?? 0 });
  Object.defineProperty(event, "pointerType", { value: init.kind ?? "mouse" });
  fireEvent(element, event);
};

export const tick = (ms: number): void => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};

/** Fake timers including animation frames, and a clean slate after each test. */
export function useFakeFrames(): void {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "requestAnimationFrame", "cancelAnimationFrame", "performance"] });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    delete document.documentElement.dataset.motion;
  });
}
