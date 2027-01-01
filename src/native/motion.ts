import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AccessibilityInfo, Animated, Easing, Platform, type EasingFunction } from "react-native";

/** Transform and opacity run on the UI thread on a phone; the web has no native driver. */
export const NATIVE_DRIVER = Platform.OS !== "web";

export const OPEN_MS = 240;
/** Leaving is quicker than arriving. */
export const CLOSE_MS = 180;

export const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
/** For things that change size or move within the page. */
export const EASE_IN_OUT = Easing.bezier(0.645, 0.045, 0.355, 1);

let isReduced = false;
let isWatching = false;
const listeners = new Set<() => void>();

const update = (next: boolean): void => {
  isReduced = next;
  listeners.forEach((listener) => listener());
};

// One shared subscription instead of one per animated part; a long list has hundreds of them.
const subscribe = (listener: () => void): (() => void) => {
  if (!isWatching) {
    isWatching = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(update);
    AccessibilityInfo.addEventListener("reduceMotionChanged", update);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const wantsLess = (): boolean => isReduced;

/** Whether the system asks for less movement; follows a change while the app runs. */
export const useReducedMotion = (): boolean => useSyncExternalStore(subscribe, wantsLess, wantsLess);

/**
 * Keeps something mounted until its closing animation has ended. `progress` runs from 0 (closed) to 1 (open) and turns
 * round from wherever it is when `isOpen` changes half-way.
 */
export function usePresence(
  isOpen: boolean,
  { useNativeDriver = NATIVE_DRIVER, startsOpen = false, onClosed }: { useNativeDriver?: boolean; startsOpen?: boolean; onClosed?: () => void } = {},
): { isMounted: boolean; isSettled: boolean; progress: Animated.Value } {
  const reduced = useReducedMotion();
  const opensAtOnce = startsOpen && isOpen;
  const [isMounted, setIsMounted] = useState(isOpen);
  const [isSettled, setIsSettled] = useState(opensAtOnce);
  const progress = useRef(new Animated.Value(opensAtOnce ? 1 : 0)).current;
  const target = useRef(opensAtOnce);
  const closed = useRef(onClosed);
  closed.current = onClosed;

  // Set while rendering, so that the content is there in the same frame.
  if (isOpen && !isMounted) setIsMounted(true);

  useEffect(() => {
    if (target.current === isOpen) return;
    target.current = isOpen;
    setIsSettled(false);
    Animated.timing(progress, {
      toValue: isOpen ? 1 : 0,
      duration: reduced ? 0 : isOpen ? OPEN_MS : CLOSE_MS,
      easing: EASE_OUT,
      useNativeDriver,
    }).start(({ finished }) => {
      // An interrupted run reports `finished: false`; the run that replaced it does the rest.
      if (!finished) return;
      if (isOpen) {
        setIsSettled(true);
        return;
      }
      setIsMounted(false);
      closed.current?.();
    });
  }, [isOpen, reduced, progress, useNativeDriver]);

  return { isMounted, isSettled, progress };
}

/** A value that slides to `toValue` whenever that changes, at once with reduced motion. It starts there. */
export function useSlide(toValue: number, ms: number, easing?: EasingFunction): Animated.Value {
  const reduced = useReducedMotion();
  const [value] = useState(() => new Animated.Value(toValue));

  useEffect(() => {
    Animated.timing(value, { toValue, duration: reduced ? 0 : ms, easing, useNativeDriver: NATIVE_DRIVER }).start();
  }, [toValue, ms, easing, reduced, value]);

  return value;
}

/** `value` while `isOpen`, afterwards the last one from then: what stays on screen during closing. */
export function useLastWhile<Value>(isOpen: boolean, value: Value): Value {
  const last = useRef(value);
  if (isOpen) last.current = value;
  return last.current;
}
