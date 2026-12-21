import { REACT_LIB_STATE_KEY } from "../../core/stateKey.js";
import { EMPTY_PANEL } from "./slice.js";
/** The panel of one server; an unknown name gives the empty panel. */
export const selectAdminPanel = (state, panel) => state[REACT_LIB_STATE_KEY].adminConsole.panels[panel] ?? EMPTY_PANEL;
