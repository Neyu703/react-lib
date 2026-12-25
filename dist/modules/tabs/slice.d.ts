import { type PayloadAction } from "@reduxjs/toolkit";
export interface TabsState {
    /** Active tab id per tab group. */
    active: Record<string, string>;
}
export declare const { tabSelected }: import("@reduxjs/toolkit").CaseReducerActions<{
    tabSelected: (state: import("@reduxjs/toolkit").WritableNonArrayDraft<TabsState>, { payload }: PayloadAction<{
        group: string;
        tab: string;
    }>) => void;
}, "tabs">;
export declare const tabsReducer: import("@reduxjs/toolkit").Reducer<TabsState>;
