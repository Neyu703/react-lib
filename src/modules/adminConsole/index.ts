import { ADMIN_TEXTS } from "./texts.js";
import { adminConsoleReducer } from "./slice.js";
import { createAdminThunks } from "./thunks.js";
import { createAdminViews } from "./views.js";
import type { AdminConsoleOptions } from "./types.js";

/** Module form: `reducerKey` + `reducer` for `createReactLibReducers`. The components come from `createAdminConsole`, because they need the app's server API. */
export const adminConsoleModule = {
  reducerKey: "adminConsole",
  reducer: adminConsoleReducer,
} as const;

/**
 * The admin console of a server: status strip, sessions, actions (message, update request, server update) and a live log.
 * Returns the thunks to dispatch (`loadPanel`, `loadStatus`, `loadLog`, ...) and the components `AdminConsole` and `AdminLog`.
 * The app polls: dispatch a load thunk now and then.
 */
export function createAdminConsole({
  api,
  locale = "en",
  texts: textOverrides,
  maxLogEntries = 2000,
  senderStorageKey,
  needsLogin = () => false,
}: AdminConsoleOptions) {
  const texts = { ...ADMIN_TEXTS[locale], ...textOverrides };
  const thunks = createAdminThunks({ api, texts, maxLogEntries, needsLogin });
  return { ...thunks, ...createAdminViews({ texts, thunks, senderStorageKey }) };
}

export { ADMIN_TEXTS } from "./texts.js";
export {
  adminLogAppended,
  adminPanelPatched,
  adminSignedIn,
  type AdminConsoleState,
} from "./slice.js";
export { selectAdminPanel, type AdminRoot } from "./select.js";
export { matchesLogFilter, useAdminPanel } from "./views.js";
export type { AdminThunk, AdminThunks } from "./thunks.js";
export * from "./types.js";
