// The gallery's store and the fakes that stand in for a backend.
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import * as lib from "../../src/index.js";

const theme = createSlice({
  name: "galleryTheme",
  initialState: { mode: "auto" as lib.ThemeMode, palette: "windows" },
  reducers: {
    modeSet: (state, { payload }: PayloadAction<lib.ThemeMode>) => {
      state.mode = payload;
    },
    paletteSet: (state, { payload }: PayloadAction<string>) => {
      state.palette = payload;
    },
  },
});

export const { modeSet, paletteSet } = theme.actions;

export const store = lib.createAppStore({ theme: theme.reducer });

export const { useAppDispatch: useGalleryDispatch, useAppSelector: useGallerySelector } = lib.createAppHooks<typeof store>();

const user = { id: "1", name: "Gast", username: "gast@example.com" };
let signedIn = false;
const session = (): lib.AuthSession => ({ authRequired: true, user: signedIn ? user : null });

lib.configureReactLib({
  authApi: {
    loadSession: () => Promise.resolve(session()),
    signIn: () => {
      signedIn = true;
      return Promise.resolve(session());
    },
    signOut: () => {
      signedIn = false;
      return Promise.resolve();
    },
  },
});

export const adminConsole = lib.createAdminConsole({
  locale: "de",
  senderStorageKey: "gallery.sender",
  api: {
    status: () => {
      const now = Date.now() / 1000;
      return Promise.resolve({
        now,
        started: now - 4000,
        version: "1.0.0",
        environment: "Demo",
        address: "localhost:8000",
        database: "demo",
        requests: 42,
        lastRequest: "GET /api/demo",
        sessions: [{ account: "gast", user: "Gast", computer: "PC-1", build: "12", buildClass: "newest", started: now - 900, lastSeen: now - 3, updating: false }],
      });
    },
    log: () => Promise.resolve([]),
    message: () => Promise.resolve(["Gast"]),
    requestUpdate: () => Promise.resolve(),
    updateServer: () => Promise.resolve({ running: "1.0.0", offered: "1.0.0", available: false, started: false }),
  },
});
