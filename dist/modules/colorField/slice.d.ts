import { type PayloadAction } from "@reduxjs/toolkit";
export interface ColorFieldState {
    /** The user's own colours, shown in every colour field's palette. */
    customColors: string[];
}
export declare const { customColorsSet }: import("@reduxjs/toolkit").CaseReducerActions<{
    customColorsSet: (state: import("@reduxjs/toolkit").WritableNonArrayDraft<ColorFieldState>, { payload }: PayloadAction<string[]>) => void;
}, "colorField">;
export declare const colorFieldReducer: import("@reduxjs/toolkit").Reducer<ColorFieldState>;
