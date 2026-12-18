import { ActivityIndicator } from "./ActivityIndicator.js";
/** Module form: `reducerKey` + `reducer` for `createReactLibReducers`, `components` for the UI. */
export declare const activityModule: {
    readonly reducerKey: "activity";
    readonly reducer: import("@reduxjs/toolkit").Reducer<import("./slice.js").ActivityState>;
    readonly components: {
        readonly ActivityIndicator: typeof ActivityIndicator;
    };
};
export { ActivityIndicator } from "./ActivityIndicator.js";
export { createActivitySink, type ActivitySink } from "./sink.js";
export { taskEnded, taskSlow, taskStarted, type ActivityState } from "./slice.js";
export type { ActivityTask, ActivityTrackOptions } from "./types.js";
