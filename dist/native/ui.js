import { useSyncExternalStore } from "react";
import { CLEAR_SEARCH, CLEAR_SELECTION, CLOSE, FOLD, LESS, LOADING, MORE, UNDO } from "../shared/defaults.js";
import { FallbackIcon } from "./FallbackIcon.js";
/** The palette "Blue" in dark, until the app sets its own. Spelled out, so that no app ships palettes it does not use. */
const STARTING_COLORS = {
    bgGrouped: "#0f1420",
    bgCard: "#171e2d",
    bgRaised: "#0f1420",
    bgField: "#171e2d",
    label: "#e6ebf5",
    labelSecondary: "#93a0ba",
    labelTertiary: "#93a0ba",
    placeholder: "#93a0ba",
    separator: "#263049",
    separatorStrong: "#263049",
    tint: "#5b8cff",
    onTint: "#0b1020",
    tintLabel: "#5b8cff",
    tintSoft: "#1c2a4d",
    green: "#4cc98a",
    orange: "#f0b04a",
    red: "#ff7a76",
    overlay: "rgba(0,0,0,0.5)",
};
let ui = {
    colors: STARTING_COLORS,
    Icon: FallbackIcon,
    bottomInset: 0,
    texts: {
        close: CLOSE,
        clearSearch: CLEAR_SEARCH,
        undo: UNDO,
        loading: LOADING,
        less: LESS,
        more: MORE,
        fold: FOLD,
        clearSelection: CLEAR_SELECTION,
    },
};
const listeners = new Set();
const subscribe = (listener) => {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
};
const currentUi = () => ui;
/** Hands the app's look to all native parts, at the start and again whenever it changes. Names left out keep their value. */
export function configureNativeUi({ texts, ...next }) {
    ui = { ...ui, ...next, texts: { ...ui.texts, ...texts } };
    listeners.forEach((listener) => listener());
}
/** The look the app has set with `configureNativeUi`, for own parts that belong with the lib's. */
export const useNativeUi = () => useSyncExternalStore(subscribe, currentUi, currentUi);
/**
 * A hook with the style sheet for the current colours. It is built once per colour object and shared: a long list holds
 * hundreds of parts that ask for it.
 */
export function nativeStyles(make) {
    const built = new WeakMap();
    return () => {
        const { colors } = useNativeUi();
        let styles = built.get(colors);
        if (!styles)
            built.set(colors, (styles = make(colors)));
        return styles;
    };
}
