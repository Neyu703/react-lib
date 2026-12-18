import { ActivityIndicator } from "./ActivityIndicator.js";
import { activityReducer } from "./slice.js";

/** Module form: `reducerKey` + `reducer` for `createReactLibReducers`, `components` for the UI. */
export const activityModule = {
  reducerKey: "activity",
  reducer: activityReducer,
  components: { ActivityIndicator },
} as const;

export { ActivityIndicator } from "./ActivityIndicator.js";
export { createActivitySink, type ActivitySink } from "./sink.js";
export { taskEnded, taskSlow, taskStarted, type ActivityState } from "./slice.js";
export type { ActivityTask, ActivityTrackOptions } from "./types.js";
