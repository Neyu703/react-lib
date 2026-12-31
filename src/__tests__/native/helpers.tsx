import { act, fireEvent } from "@testing-library/react";
import { AccessibilityInfo, Animated } from "react-native";
import { vi } from "vitest";

/** jsdom lays nothing out: hands every observed element a width, as react-native-web's `onLayout` expects. */
export function installLayout(width: number): void {
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(width);
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(10);
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(private readonly report: (entries: { target: Element }[]) => void) {}
      observe(target: Element): void {
        this.report([{ target }]);
      }
      unobserve(): void {}
      disconnect(): void {}
    },
  );
}

/** Lets animations and timers run for this long. */
export const wait = (ms: number): Promise<void> =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });

/** What the lib handed to the system to hear about "reduce motion". */
export const motionListener = (): ((isReduced: boolean) => void) =>
  vi.mocked(AccessibilityInfo.addEventListener).mock.calls[0]![1] as unknown as (isReduced: boolean) => void;

export const press = (element: Element): void => {
  fireEvent.click(element);
};

/** react-native-web ends every animation at once in tests. This holds them back until `end` is called for the newest. */
export function holdAnimations(): { end: (finished?: boolean) => void } {
  let newest: (finished: boolean) => void = () => undefined;
  vi.spyOn(Animated, "timing").mockImplementation((value, { toValue }) => {
    const animation: Partial<Animated.CompositeAnimation> = {
      start: (done) => {
        newest = (finished) => {
          (value as Animated.Value).setValue(toValue as number);
          done?.({ finished });
        };
      },
    };
    return animation as Animated.CompositeAnimation;
  });
  return { end: (finished = true) => act(() => newest(finished)) };
}
