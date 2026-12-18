import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";
import { installDomStubs } from "./domStubs.js";
import { resetReactLib } from "./reset.js";
// Setup entry for an app's vitest `setupFiles`. Installs the DOM stubs and, after each test, unmounts
// the rendered trees and resets the lib's host handlers. App-specific resets stay in the app.
installDomStubs();
afterEach(() => {
    cleanup();
    resetReactLib();
});
