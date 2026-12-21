import type { Store } from "@reduxjs/toolkit";
import { render, renderHook, type RenderHookResult, type RenderResult } from "@testing-library/react";
import { createElement, type ReactElement, type ReactNode } from "react";
import { Provider } from "react-redux";

/** Renders `ui` under a react-redux Provider for an app's own store; returns that store too. */
export function renderWithStore<S extends Store>(ui: ReactElement, store: S): RenderResult & { store: S } {
  const wrapper = ({ children }: { children: ReactNode }) => createElement(Provider, { store, children });
  return { store, ...(render(ui, { wrapper }) as RenderResult) };
}

/** Runs `hook` under a react-redux Provider for an app's own store; `initialProps` go to the hook. */
export function renderHookWithStore<Result, Props, S extends Store>(
  hook: (props: Props) => Result,
  store: S,
  options: { initialProps?: Props } = {},
): RenderHookResult<Result, Props> & { store: S } {
  const wrapper = ({ children }: { children: ReactNode }) => createElement(Provider, { store, children });
  return { store, ...renderHook(hook, { wrapper, initialProps: options.initialProps }) };
}
