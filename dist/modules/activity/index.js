import { ActivityIndicator } from "./ActivityIndicator.js";
import { activityReducer } from "./slice.js";
/** Module form: `reducerKey` + `reducer` for `createReactLibReducers`, `components` for the UI. */
export const activityModule = {
    reducerKey: "activity",
    reducer: activityReducer,
    components: { ActivityIndicator },
};
export { ActivityIndicator } from "./ActivityIndicator.js";
export { createActivitySink } from "./sink.js";
export { taskEnded, taskSlow, taskStarted } from "./slice.js";
