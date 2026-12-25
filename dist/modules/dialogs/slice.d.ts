import { type PayloadAction } from "@reduxjs/toolkit";
import type { DialogBox } from "./types.js";
export interface DialogsState {
    /** Open non-exempt dialogs, oldest first; the "max open dialogs" limit evicts from the front. */
    openIds: string[];
    limit: number;
    /** Remembered position and size of the floating dialogs, by dialog id. */
    boxes: Record<string, DialogBox>;
    /** Counts "forget all boxes" requests, so floating dialogs can put themselves back in the middle. */
    boxesReset: number;
}
export declare const { dialogOpened, dialogClosed, dialogLimitSet, dialogBoxesLoaded, dialogBoxSaved, dialogBoxesReset, }: import("@reduxjs/toolkit").CaseReducerActions<{
    dialogOpened: (state: import("@reduxjs/toolkit").WritableNonArrayDraft<DialogsState>, { payload }: PayloadAction<{
        id: string;
    }>) => void;
    dialogClosed: (state: import("@reduxjs/toolkit").WritableNonArrayDraft<DialogsState>, { payload }: PayloadAction<{
        id: string;
    }>) => void;
    dialogLimitSet: (state: import("@reduxjs/toolkit").WritableNonArrayDraft<DialogsState>, { payload }: PayloadAction<string | number>) => void;
    dialogBoxesLoaded: (state: import("@reduxjs/toolkit").WritableNonArrayDraft<DialogsState>, { payload }: PayloadAction<Record<string, DialogBox>>) => void;
    dialogBoxSaved: (state: import("@reduxjs/toolkit").WritableNonArrayDraft<DialogsState>, { payload }: PayloadAction<{
        id: string;
        box: DialogBox;
    }>) => void;
    dialogBoxesReset: (state: import("@reduxjs/toolkit").WritableNonArrayDraft<DialogsState>) => void;
}, "dialogs">;
export declare const dialogsReducer: import("@reduxjs/toolkit").Reducer<DialogsState>;
