import type { Store } from "@reduxjs/toolkit";
import { type RenderHookResult, type RenderResult } from "@testing-library/react";
import { type ReactElement } from "react";
/** Renders `ui` under a react-redux Provider for an app's own store; returns that store too. */
export declare function renderWithStore<S extends Store>(ui: ReactElement, store: S): RenderResult & {
    store: S;
};
/** Runs `hook` under a react-redux Provider for an app's own store; `initialProps` go to the hook. */
export declare function renderHookWithStore<Result, Props, S extends Store>(hook: (props: Props) => Result, store: S, options?: {
    initialProps?: Props;
}): RenderHookResult<Result, Props> & {
    store: S;
};
