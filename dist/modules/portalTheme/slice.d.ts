import { type PayloadAction } from "@reduxjs/toolkit";
import type { PortalThemeState } from "./types.js";
export declare const { portalThemeSet }: import("@reduxjs/toolkit").CaseReducerActions<{
    portalThemeSet: (_state: import("@reduxjs/toolkit").WritableNonArrayDraft<PortalThemeState>, { payload }: PayloadAction<PortalThemeState>) => PortalThemeState;
}, "portalTheme">;
export declare const portalThemeReducer: import("@reduxjs/toolkit").Reducer<PortalThemeState>;
