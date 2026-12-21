import { adminLogAppended, adminPanelPatched, adminSignedIn } from "./slice.js";
import { selectAdminPanel } from "./select.js";
/** The calls of the console as thunks bound to one server API; `createAdminConsole` builds them. */
export function createAdminThunks({ api, texts, maxLogEntries, needsLogin }) {
    const failure = (panel, message, shown = message) => adminPanelPatched({
        panel,
        patch: { busy: false, error: shown, needsLogin: needsLogin(message) },
    });
    /** A load that is still running is shared instead of started again: a slow server must not pile up the polls. */
    const running = new Map();
    const shared = (key, load) => (dispatch, getState, extra) => {
        const pending = running.get(key);
        if (pending)
            return pending;
        const started = Promise.resolve(load(dispatch, getState, extra)).finally(() => {
            running.delete(key);
        });
        running.set(key, started);
        return started;
    };
    const guarded = (panel, work) => async (dispatch, getState, extra) => {
        try {
            await work(dispatch, getState, extra);
        }
        catch (error) {
            dispatch(failure(panel, error.message));
        }
    };
    const readStatus = (panel) => async (dispatch) => {
        const status = await api.status(panel);
        dispatch(adminPanelPatched({ panel, patch: { status, error: "", needsLogin: false } }));
    };
    const readLog = (panel) => async (dispatch, getState) => {
        const entries = await api.log(panel, selectAdminPanel(getState(), panel).lastLogId);
        dispatch(adminPanelPatched({ panel, patch: { error: "", needsLogin: false } }));
        dispatch(adminLogAppended({ panel, entries, max: maxLogEntries }));
    };
    /** Runs an action and shows its outcome; `describe` turns the answer into the text. */
    const act = (panel, call, describe, describeError = (message) => message) => async (dispatch) => {
        dispatch(adminPanelPatched({ panel, patch: { busy: true, result: "", error: "" } }));
        try {
            const answer = await call();
            dispatch(adminPanelPatched({ panel, patch: { busy: false, result: describe(answer) } }));
            return answer;
        }
        catch (error) {
            const message = error.message;
            dispatch(failure(panel, message, describeError(message)));
            return null;
        }
    };
    return {
        /** Reads the status. A failure becomes the panel's error. */
        loadStatus: (panel) => shared(`status:${panel}`, guarded(panel, readStatus(panel))),
        /** Reads the log lines after the last known one. */
        loadLog: (panel) => shared(`log:${panel}`, guarded(panel, readLog(panel))),
        /** Status, then the new log lines; a failure shows once. */
        loadPanel: (panel) => shared(`panel:${panel}`, guarded(panel, async (dispatch, getState, extra) => {
            await readStatus(panel)(dispatch, getState, extra);
            await readLog(panel)(dispatch, getState, extra);
        })),
        /** Tells every panel that the user signed in. */
        signedIn: () => adminSignedIn(),
        /** Resolves to true when at least one client received the message. */
        sendMessage: (panel, account, content, sender) => async (dispatch, getState, extra) => {
            const delivered = await act(panel, () => api.message(panel, account, { ...content, sender }), (names) => (names.length === 0 ? texts.nobodyReached : texts.delivered(names)), texts.sendFailed)(dispatch, getState, extra);
            return delivered !== null && delivered.length > 0;
        },
        requestUpdate: (panel, account) => act(panel, () => api.requestUpdate(panel, account), () => texts.updateRequested(account)),
        updateServer: (panel) => act(panel, () => api.updateServer(panel), texts.serverUpdate),
    };
}
