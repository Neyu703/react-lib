import { render, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { Provider } from "react-redux";
/** Renders `ui` under a react-redux Provider for an app's own store; returns that store too. */
export function renderWithStore(ui, store) {
    const wrapper = ({ children }) => createElement(Provider, { store, children });
    return { store, ...render(ui, { wrapper }) };
}
/** Runs `hook` under a react-redux Provider for an app's own store; `initialProps` go to the hook. */
export function renderHookWithStore(hook, store, options = {}) {
    const wrapper = ({ children }) => createElement(Provider, { store, children });
    return { store, ...renderHook(hook, { wrapper, initialProps: options.initialProps }) };
}
