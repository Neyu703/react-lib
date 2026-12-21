import { REACT_LIB_STATE_KEY } from "../../core/stateKey.js";
import type { AdminConsoleState } from "./slice.js";
import { EMPTY_PANEL } from "./slice.js";
import type { AdminPanel } from "./types.js";

/** The part of an app's root state the console reads. */
export type AdminRoot = {
  [Key in typeof REACT_LIB_STATE_KEY]: { adminConsole: AdminConsoleState };
};

/** The panel of one server; an unknown name gives the empty panel. */
export const selectAdminPanel = (state: AdminRoot, panel: string): AdminPanel =>
  state[REACT_LIB_STATE_KEY].adminConsole.panels[panel] ?? EMPTY_PANEL;
