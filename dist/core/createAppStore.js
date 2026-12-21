import { configureStore, } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import { reactLibReducer } from "./createReducers.js";
import { REACT_LIB_STATE_KEY } from "./stateKey.js";
/**
 * A store for a host app: the app's reducers plus the lib reducer under `REACT_LIB_STATE_KEY`.
 * Default middleware (thunks, serialisability check) stays on.
 */
export function createAppStore(reducers, options = {}) {
    const map = { ...reducers, [REACT_LIB_STATE_KEY]: reactLibReducer };
    // One cast: RTK cannot relate the generic preloaded state to the reducer map it is built from.
    const preloadedState = options.preloadedState;
    return configureStore({ reducer: map, preloadedState });
}
/**
 * Typed hooks for an app store type, so components get the app's state and dispatch types:
 * `const { useAppDispatch, useAppSelector } = createAppHooks<AppStore<typeof reducers>>();`
 */
export function createAppHooks() {
    return {
        useAppDispatch: () => useDispatch(),
        useAppSelector: (select) => useSelector((state) => select(state)),
    };
}
