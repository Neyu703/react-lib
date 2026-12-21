import type { DialogBox } from "../modules/dialogs/index.js";
import type { AuthApi } from "../modules/auth/index.js";
import type { ThemeChoice } from "../modules/theme/index.js";
import type { UpdateStatus } from "../modules/updater/index.js";

/** What the lib reports to or asks from the host app. Set once at the start with `configureReactLib`. */
export interface ReactLibHandlers {
  /** A floating dialog was moved or resized: keep its box between starts. */
  saveDialogBox: (id: string, box: DialogBox) => Promise<unknown>;
  loadCustomColors: () => Promise<string[]>;
  /** Saves the user's own colours and returns the list as stored. */
  saveCustomColors: (colors: string[]) => Promise<string[]>;
  /** Asks the server to install the new version. */
  startUpdate: () => Promise<UpdateStatus>;
  /** A link in the changelog wants this tab. */
  openTab: (tab: string) => void;
  /** The user changed "close after success" in the progress dialog: keep the choice. */
  autoCloseChanged: (value: boolean) => void;
  /** The user chose another mode or palette (`ThemeToggle`, `PaletteSelect`): keep the choice. */
  saveTheme: (choice: ThemeChoice) => void;
  /** The REST client of the sign-in (`createAuthApi`); without it the lib talks to `/api/auth`. */
  authApi?: AuthApi;
}

const NOTHING: ReactLibHandlers = {
  saveDialogBox: () => Promise.resolve(),
  loadCustomColors: () => Promise.resolve([]),
  saveCustomColors: (colors) => Promise.resolve(colors),
  startUpdate: () => Promise.resolve({ state: "failed", message: "" }),
  openTab: () => undefined,
  autoCloseChanged: () => undefined,
  saveTheme: () => undefined,
};

let handlers: ReactLibHandlers = NOTHING;

interface ConfigureOptions {
  /** The handlers the app's active modules need. Names missing from `next` are reported once in the console; nothing else changes. */
  requires?: (keyof ReactLibHandlers)[];
}

/** Replaces the whole configuration: the given handlers are used, all others (also those of an earlier call) fall back to their harmless defaults.
 *  Pass `requires` to be told about handlers the app forgot. */
export const configureReactLib = (next: Partial<ReactLibHandlers>, options: ConfigureOptions = {}): void => {
  handlers = { ...NOTHING, ...next };
  const missing = (options.requires ?? []).filter((name) => next[name] === undefined);
  if (missing.length) console.warn(`[react-lib] Handler fehlt, die Lib nutzt dafür wirkungslose Standardfunktionen: ${missing.join(", ")}`);
};

export const reactLibHandlers = (): ReactLibHandlers => handlers;
