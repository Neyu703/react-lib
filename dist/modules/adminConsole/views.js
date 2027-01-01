import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "../../web/buttons/Button.js";
import { SearchField } from "../../web/inputs/SearchField.js";
import { Select } from "../../web/inputs/Select.js";
import { Switch } from "../../web/inputs/Switch.js";
import { useReactLibDispatch, useReactLibSelector, useReactLibThunk } from "../../core/hooks.js";
import { Notice } from "../feedback/index.js";
import { EMPTY_PANEL, adminPanelPatched } from "./slice.js";
import { ADMIN_ALL, } from "./types.js";
export const MAX_SENDER_CHARS = 60;
const isAlert = (entry) => entry.level === "WARNING" || entry.level === "ERROR";
/** Whether a log line passes the text filter and the level filter. */
export function matchesLogFilter(entry, text, level) {
    if (level === "warnings" && !isAlert(entry))
        return false;
    const needle = text.trim().toLowerCase();
    return (needle === "" ||
        `${entry.user} ${entry.request} ${entry.text} ${entry.build}`.toLowerCase().includes(needle));
}
/** The state of one server in the store (the empty panel before the first answer). */
export const useAdminPanel = (panel) => useReactLibSelector((state) => state.adminConsole.panels[panel] ?? EMPTY_PANEL);
const usePanelField = (panel, key) => useReactLibSelector((state) => (state.adminConsole.panels[panel] ?? EMPTY_PANEL)[key]);
/** The components of one console; `createAdminConsole` binds them to its texts and calls. */
export function createAdminViews({ texts, thunks, senderStorageKey }) {
    function StatusStrip({ status }) {
        return (_jsxs("section", { className: "admin-status", "aria-label": "Status", children: [_jsxs("div", { className: "admin-status-item", children: [_jsx("span", { className: "admin-label", children: texts.api }), _jsx("span", { className: "admin-value", children: status.address }), _jsx("span", { className: "admin-detail", children: texts.versionLine(status.environment, status.version) })] }), _jsxs("div", { className: "admin-status-item", children: [_jsx("span", { className: "admin-label", children: texts.uptime }), _jsx("span", { className: "admin-value", children: texts.duration(status.now - status.started) })] }), _jsxs("div", { className: "admin-status-item", children: [_jsx("span", { className: "admin-label", children: texts.requests }), _jsx("span", { className: "admin-value", children: status.requests }), _jsx("span", { className: "admin-detail", children: status.lastRequest || texts.noRequests })] }), _jsxs("div", { className: "admin-status-item", children: [_jsx("span", { className: "admin-label", children: texts.database }), _jsx("span", { className: "admin-value", children: status.database })] })] }));
    }
    function SessionTable({ status, target, onTarget, }) {
        const { sessions, now } = status;
        const showIdle = sessions.some((session) => session.idleSince !== undefined);
        return (_jsxs("section", { children: [_jsx("h3", { className: "admin-heading", children: texts.sessionsTitle(sessions.length) }), sessions.length === 0 ? (_jsx("p", { className: "admin-hint", children: texts.noSessions })) : (_jsx("div", { className: "admin-table-scroll", children: _jsxs("table", { className: "admin-table", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: texts.columns.account }), _jsx("th", { children: texts.columns.computer }), _jsx("th", { children: texts.columns.build }), _jsx("th", { children: texts.columns.running }), _jsx("th", { children: texts.columns.lastSeen }), showIdle && _jsx("th", { children: texts.columns.idle })] }) }), _jsx("tbody", { children: sessions.map((session) => (_jsxs("tr", { className: session.account === target ? "selected" : "", onClick: () => onTarget(session.account), children: [_jsx("td", { className: `admin-build-${session.buildClass}`, children: _jsx("button", { type: "button", className: "admin-pick", "aria-pressed": session.account === target, children: session.user }) }), _jsx("td", { children: session.computer }), _jsxs("td", { children: [session.build || "-", session.buildClass && session.buildClass !== "unknown" && (_jsx("span", { className: `admin-build-state admin-build-${session.buildClass}`, children: texts.buildState(session.buildClass) }))] }), _jsxs("td", { children: [texts.duration(now - session.started), session.updating ? texts.updating : ""] }), _jsx("td", { children: texts.seenAgo(texts.duration(now - session.lastSeen)) }), showIdle && (_jsx("td", { children: session.idleSince
                                                ? texts.idleSince(texts.duration(now - session.idleSince))
                                                : "-" }))] }, `${session.account}@${session.computer}`))) })] }) }))] }));
    }
    function AdminActions({ panel, status, target, onTarget, composer, heading, }) {
        const dispatch = useReactLibThunk();
        const busy = usePanelField(panel, "busy");
        const result = usePanelField(panel, "result");
        const error = usePanelField(panel, "error");
        const [sender, setSender] = useState(() => localStorage.getItem(senderStorageKey) ?? "");
        const [confirming, setConfirming] = useState("");
        const { sessions } = status;
        const disconnected = target !== ADMIN_ALL && !sessions.some((session) => session.account === target);
        const label = target === ADMIN_ALL ? texts.allLabel : target;
        const send = (content) => {
            localStorage.setItem(senderStorageKey, sender.trim());
            return dispatch(thunks.sendMessage(panel, target, content, sender.trim()));
        };
        const confirmed = () => {
            const action = confirming;
            setConfirming("");
            if (action === "server")
                void dispatch(thunks.updateServer(panel));
            else
                void dispatch(thunks.requestUpdate(panel, target));
        };
        return (_jsxs("section", { className: "admin-actions", "aria-label": texts.actions, children: [heading, _jsxs("div", { className: "admin-row", children: [_jsx("span", { className: "admin-field", children: texts.target }), _jsx(Select, { id: `${panel}-target`, label: texts.target, value: target, onChange: onTarget, options: [
                                [ADMIN_ALL, texts.allTargets],
                                ...(disconnected ? [[target, texts.disconnected(target), true]] : []),
                                ...sessions.map((session) => [session.account, session.account]),
                            ] }), _jsxs("span", { className: "admin-from", children: [_jsx("span", { className: "admin-field", children: texts.senderLabel }), _jsx("input", { className: "admin-sender", type: "text", "aria-label": texts.sender, placeholder: texts.senderPlaceholder, maxLength: MAX_SENDER_CHARS, value: sender, onChange: (event) => setSender(event.target.value) })] })] }), composer({ label, busy, giphyKey: status.giphy_key, onSend: send }), _jsx("div", { className: "admin-row", children: confirming === "" ? (_jsxs(_Fragment, { children: [_jsx(Button, { disabled: busy, onClick: () => setConfirming("request"), children: texts.requestUpdate }), _jsx(Button, { disabled: busy, onClick: () => setConfirming("server"), children: texts.updateServer })] })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: confirming === "server"
                                    ? texts.updateServerConfirm
                                    : texts.requestUpdateConfirm(label) }), _jsx(Button, { variant: "primary", disabled: busy, onClick: confirmed, children: confirming === "server" ? texts.updateServerYes : texts.requestUpdateYes }), _jsx(Button, { onClick: () => setConfirming(""), children: texts.cancel })] })) }), result ? _jsx("p", { className: "admin-result", role: "status", children: result }) : null, error ? _jsx(Notice, { tone: "error", children: error }) : null] }));
    }
    /** Status, sessions and actions of one server; `children` (e.g. the log) follow once the status is known. */
    function AdminConsole({ panel, composer, actionsHeading, children }) {
        const status = usePanelField(panel, "status");
        const error = usePanelField(panel, "error");
        const needsLogin = usePanelField(panel, "needsLogin");
        const [target, setTarget] = useState(ADMIN_ALL);
        if (status === null) {
            return (_jsx("p", { className: "admin-hint", role: "status", children: needsLogin ? "" : error ? texts.notReachable(error) : texts.loading }));
        }
        return (_jsxs("div", { className: "admin-console", children: [error && !needsLogin ? _jsx(Notice, { tone: "error", children: texts.notReachable(error) }) : null, _jsx(StatusStrip, { status: status }), _jsx(SessionTable, { status: status, target: target, onTarget: setTarget }), _jsx(AdminActions, { panel: panel, status: status, target: target, onTarget: setTarget, composer: composer, heading: actionsHeading }), children] }));
    }
    /** The live log of one server: filter, level, pause (and optionally clear). Follows the end unless paused. */
    function AdminLog({ panel, canClear = false }) {
        const dispatch = useReactLibDispatch();
        const log = usePanelField(panel, "log");
        const filterText = usePanelField(panel, "filterText");
        const level = usePanelField(panel, "level");
        const paused = usePanelField(panel, "paused");
        const error = usePanelField(panel, "error");
        const patch = (change) => {
            dispatch(adminPanelPatched({ panel, patch: change }));
        };
        const shown = useMemo(() => log.filter((entry) => matchesLogFilter(entry, filterText, level)), [log, filterText, level]);
        const lines = useRef(null);
        // not scrollIntoView: that scrolls every scrollable ancestor too and pushes the status out of sight
        useEffect(() => {
            if (!paused && lines.current)
                lines.current.scrollTop = lines.current.scrollHeight;
        }, [shown, paused]);
        return (_jsxs("section", { className: "admin-log", children: [_jsxs("div", { className: "admin-row", children: [_jsx("h3", { className: "admin-heading", children: texts.log }), _jsx(SearchField, { id: `${panel}-log-filter`, label: texts.filter, placeholder: texts.filterPlaceholder, value: filterText, onChange: (value) => patch({ filterText: value }) }), _jsx(Select, { id: `${panel}-log-level`, label: texts.level, value: level, onChange: (value) => patch({ level: value }), options: [
                                ["all", texts.levelAll],
                                ["warnings", texts.levelWarnings],
                            ] }), _jsx(Switch, { checked: paused, onChange: (on) => patch({ paused: on }), children: texts.pause }), canClear && (_jsx(Button, { size: "small", onClick: () => patch({ log: [] }), children: texts.clear })), _jsxs("span", { className: "admin-count", children: [shown.length, " / ", log.length] })] }), error ? _jsx(Notice, { tone: "error", children: texts.notReachable(error) }) : null, _jsx("div", { ref: lines, className: "admin-lines", role: "region", "aria-label": texts.log, tabIndex: 0, children: shown.map((entry) => {
                        const build = `admin-build-${entry.buildClass || "unknown"}`;
                        return (_jsxs("div", { className: `admin-line${isAlert(entry) ? " alert" : ""}`, children: [_jsx("span", { className: "admin-time", children: entry.time.slice(11) }), _jsx("span", { className: "admin-level", children: entry.level }), entry.request ? (_jsxs(_Fragment, { children: [_jsx("span", { className: build, children: entry.user }), _jsx("span", { children: entry.request }), entry.build ? _jsxs("span", { className: build, children: ["[Build ", entry.build, "]"] }) : null] })) : (_jsx("span", { children: entry.text })), entry.group !== undefined && (_jsxs("span", { className: "admin-idle", children: ["idle x", entry.count] }))] }, entry.id));
                    }) })] }));
    }
    return { AdminConsole, AdminLog };
}
