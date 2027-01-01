import { Animated, type EasingFunction } from "react-native";
/** Transform and opacity run on the UI thread on a phone; the web has no native driver. */
export declare const NATIVE_DRIVER: boolean;
export declare const OPEN_MS = 240;
/** Leaving is quicker than arriving. */
export declare const CLOSE_MS = 180;
export declare const EASE_OUT: EasingFunction;
/** For things that change size or move within the page. */
export declare const EASE_IN_OUT: EasingFunction;
/** Whether the system asks for less movement; follows a change while the app runs. */
export declare const useReducedMotion: () => boolean;
/**
 * Keeps something mounted until its closing animation has ended. `progress` runs from 0 (closed) to 1 (open) and turns
 * round from wherever it is when `isOpen` changes half-way.
 */
export declare function usePresence(isOpen: boolean, { useNativeDriver, startsOpen, onClosed }?: {
    useNativeDriver?: boolean;
    startsOpen?: boolean;
    onClosed?: () => void;
}): {
    isMounted: boolean;
    isSettled: boolean;
    progress: Animated.Value;
};
/** A value that slides to `toValue` whenever that changes, at once with reduced motion. It starts there. */
export declare function useSlide(toValue: number, ms: number, easing?: EasingFunction): Animated.Value;
/** `value` while `isOpen`, afterwards the last one from then: what stays on screen during closing. */
export declare function useLastWhile<Value>(isOpen: boolean, value: Value): Value;
