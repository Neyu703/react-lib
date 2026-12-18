import { type EnhancedStore, type ReducersMapObject, type StateFromReducersMapObject, type UnknownAction } from "@reduxjs/toolkit";
import { type ReactLibState } from "./createReducers.js";
import { REACT_LIB_STATE_KEY } from "./stateKey.js";
/** The state of an app store: its own slices plus the lib state under `REACT_LIB_STATE_KEY`. */
export type AppRootState<Reducers extends ReducersMapObject> = StateFromReducersMapObject<Reducers> & {
    [REACT_LIB_STATE_KEY]: ReactLibState;
};
/** The store type `createAppStore` returns for the given app reducers. */
export type AppStore<Reducers extends ReducersMapObject> = EnhancedStore<AppRootState<Reducers>, UnknownAction>;
/** The dispatch type of an app store. */
export type AppDispatch<Reducers extends ReducersMapObject> = AppStore<Reducers>["dispatch"];
export interface CreateAppStoreOptions<Reducers extends ReducersMapObject> {
    /** Starting state for the app's slices (the lib part always starts from its reducers' defaults). */
    preloadedState?: Partial<StateFromReducersMapObject<Reducers>>;
}
/**
 * A store for a host app: the app's reducers plus the lib reducer under `REACT_LIB_STATE_KEY`.
 * Default middleware (thunks, serialisability check) stays on.
 */
export declare function createAppStore<Reducers extends ReducersMapObject>(reducers: Reducers, options?: CreateAppStoreOptions<Reducers>): AppStore<Reducers>;
/**
 * Typed hooks for an app store type, so components get the app's state and dispatch types:
 * `const { useAppDispatch, useAppSelector } = createAppHooks<AppStore<typeof reducers>>();`
 */
export declare function createAppHooks<Store extends {
    getState(): unknown;
    dispatch: unknown;
}>(): {
    useAppDispatch: () => Store["dispatch"];
    useAppSelector: <Selected>(select: (state: ReturnType<Store["getState"]>) => Selected) => Selected;
};
