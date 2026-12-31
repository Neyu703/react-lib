import { jsx as _jsx } from "react/jsx-runtime";
import { useRef, useState } from "react";
import { Animated, View } from "react-native";
import { usePresence } from "./motion.js";
/**
 * Folds its content open and shut, so that nothing below it jumps. While it closes it keeps showing the last content,
 * even if the caller has none left. `startsOpen` skips the first opening.
 */
export function Fold({ isOpen, startsOpen, onClosed, children, }) {
    // Heights cannot run on the native driver.
    const { isMounted, isSettled, progress } = usePresence(isOpen, { useNativeDriver: false, startsOpen, onClosed });
    const [height, setHeight] = useState(0);
    const last = useRef(children);
    if (isOpen)
        last.current = children;
    if (!isMounted)
        return null;
    // Once open, the height is free again: content may grow, and focus rings are not cut off.
    const folding = isSettled ? undefined : { height: Animated.multiply(progress, height), opacity: progress, overflow: "hidden" };
    return (_jsx(Animated.View, { style: folding, children: _jsx(View, { testID: "fold-content", onLayout: (event) => setHeight(event.nativeEvent.layout.height), children: last.current }) }));
}
