import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "../../web/buttons/Button.js";
import type { MessageContent } from "../../messages/draft.js";
import { SearchField } from "../../web/inputs/SearchField.js";
import { Select } from "../../web/inputs/Select.js";
import { Switch } from "../../web/inputs/Switch.js";
import { useReactLibDispatch, useReactLibSelector, useReactLibThunk } from "../../core/hooks.js";
import { Notice } from "../feedback/index.js";
import { EMPTY_PANEL, adminPanelPatched } from "./slice.js";
import type { AdminThunks } from "./thunks.js";
import {
  ADMIN_ALL,
  type AdminConsoleProps,
  type AdminLogEntry,
  type AdminLogLevel,
  type AdminPanel,
  type AdminStatus,
  type AdminTexts,
} from "./types.js";

export const MAX_SENDER_CHARS = 60;

const isAlert = (entry: AdminLogEntry): boolean =>
  entry.level === "WARNING" || entry.level === "ERROR";

/** Whether a log line passes the text filter and the level filter. */
export function matchesLogFilter(
  entry: AdminLogEntry,
  text: string,
  level: AdminLogLevel,
): boolean {
  if (level === "warnings" && !isAlert(entry)) return false;
  const needle = text.trim().toLowerCase();
  return (
    needle === "" ||
    `${entry.user} ${entry.request} ${entry.text} ${entry.build}`.toLowerCase().includes(needle)
  );
}

/** The state of one server in the store (the empty panel before the first answer). */
export const useAdminPanel = (panel: string): AdminPanel =>
  useReactLibSelector((state) => state.adminConsole.panels[panel] ?? EMPTY_PANEL);

const usePanelField = <Key extends keyof AdminPanel>(panel: string, key: Key): AdminPanel[Key] =>
  useReactLibSelector((state) => (state.adminConsole.panels[panel] ?? EMPTY_PANEL)[key]);

interface ViewDeps {
  texts: AdminTexts;
  thunks: AdminThunks;
  senderStorageKey: string;
}

/** The components of one console; `createAdminConsole` binds them to its texts and calls. */
export function createAdminViews({ texts, thunks, senderStorageKey }: ViewDeps) {
  function StatusStrip({ status }: { status: AdminStatus }) {
    return (
      <section className="admin-status" aria-label="Status">
        <div className="admin-status-item">
          <span className="admin-label">{texts.api}</span>
          <span className="admin-value">{status.address}</span>
          <span className="admin-detail">
            {texts.versionLine(status.environment, status.version)}
          </span>
        </div>
        <div className="admin-status-item">
          <span className="admin-label">{texts.uptime}</span>
          <span className="admin-value">{texts.duration(status.now - status.started)}</span>
        </div>
        <div className="admin-status-item">
          <span className="admin-label">{texts.requests}</span>
          <span className="admin-value">{status.requests}</span>
          <span className="admin-detail">{status.lastRequest || texts.noRequests}</span>
        </div>
        <div className="admin-status-item">
          <span className="admin-label">{texts.database}</span>
          <span className="admin-value">{status.database}</span>
        </div>
      </section>
    );
  }

  function SessionTable({
    status,
    target,
    onTarget,
  }: {
    status: AdminStatus;
    target: string;
    onTarget: (account: string) => void;
  }) {
    const { sessions, now } = status;
    const showIdle = sessions.some((session) => session.idleSince !== undefined);
    return (
      <section>
        <h3 className="admin-heading">{texts.sessionsTitle(sessions.length)}</h3>
        {sessions.length === 0 ? (
          <p className="admin-hint">{texts.noSessions}</p>
        ) : (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{texts.columns.account}</th>
                  <th>{texts.columns.computer}</th>
                  <th>{texts.columns.build}</th>
                  <th>{texts.columns.running}</th>
                  <th>{texts.columns.lastSeen}</th>
                  {showIdle && <th>{texts.columns.idle}</th>}
                </tr>
              </thead>
              <tbody>
                {sessions.map((session) => (
                  <tr
                    key={`${session.account}@${session.computer}`}
                    className={session.account === target ? "selected" : ""}
                    onClick={() => onTarget(session.account)}
                  >
                    <td className={`admin-build-${session.buildClass}`}>
                      {/* the click bubbles to the row; the button makes the choice reachable by keyboard */}
                      <button
                        type="button"
                        className="admin-pick"
                        aria-pressed={session.account === target}
                      >
                        {session.user}
                      </button>
                    </td>
                    <td>{session.computer}</td>
                    <td>
                      {session.build || "-"}
                      {session.buildClass && session.buildClass !== "unknown" && (
                        <span className={`admin-build-state admin-build-${session.buildClass}`}>
                          {texts.buildState(session.buildClass)}
                        </span>
                      )}
                    </td>
                    <td>
                      {texts.duration(now - session.started)}
                      {session.updating ? texts.updating : ""}
                    </td>
                    <td>{texts.seenAgo(texts.duration(now - session.lastSeen))}</td>
                    {showIdle && (
                      <td>
                        {session.idleSince
                          ? texts.idleSince(texts.duration(now - session.idleSince))
                          : "-"}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    );
  }

  function AdminActions({
    panel,
    status,
    target,
    onTarget,
    composer,
    heading,
  }: Pick<AdminConsoleProps, "panel" | "composer"> & {
    status: AdminStatus;
    target: string;
    onTarget: (account: string) => void;
    heading?: AdminConsoleProps["actionsHeading"];
  }) {
    const dispatch = useReactLibThunk();
    const busy = usePanelField(panel, "busy");
    const result = usePanelField(panel, "result");
    const error = usePanelField(panel, "error");
    const [sender, setSender] = useState(() => localStorage.getItem(senderStorageKey) ?? "");
    const [confirming, setConfirming] = useState<"" | "request" | "server">("");
    const { sessions } = status;
    const disconnected =
      target !== ADMIN_ALL && !sessions.some((session) => session.account === target);
    const label = target === ADMIN_ALL ? texts.allLabel : target;
    const send = (content: MessageContent): Promise<boolean> => {
      localStorage.setItem(senderStorageKey, sender.trim());
      return dispatch(thunks.sendMessage(panel, target, content, sender.trim()));
    };
    const confirmed = (): void => {
      const action = confirming;
      setConfirming("");
      if (action === "server") void dispatch(thunks.updateServer(panel));
      else void dispatch(thunks.requestUpdate(panel, target));
    };

    return (
      <section className="admin-actions" aria-label={texts.actions}>
        {heading}
        <div className="admin-row">
          <span className="admin-field">{texts.target}</span>
          <Select
            id={`${panel}-target`}
            label={texts.target}
            value={target}
            onChange={onTarget}
            options={[
              [ADMIN_ALL, texts.allTargets],
              ...(disconnected ? [[target, texts.disconnected(target), true] as const] : []),
              ...sessions.map((session) => [session.account, session.account] as const),
            ]}
          />
          <span className="admin-from">
            <span className="admin-field">{texts.senderLabel}</span>
            <input
              className="admin-sender"
              type="text"
              aria-label={texts.sender}
              placeholder={texts.senderPlaceholder}
              maxLength={MAX_SENDER_CHARS}
              value={sender}
              onChange={(event) => setSender(event.target.value)}
            />
          </span>
        </div>
        {composer({ label, busy, giphyKey: status.giphy_key, onSend: send })}
        <div className="admin-row">
          {confirming === "" ? (
            <>
              <Button disabled={busy} onClick={() => setConfirming("request")}>
                {texts.requestUpdate}
              </Button>
              <Button disabled={busy} onClick={() => setConfirming("server")}>
                {texts.updateServer}
              </Button>
            </>
          ) : (
            <>
              <span>
                {confirming === "server"
                  ? texts.updateServerConfirm
                  : texts.requestUpdateConfirm(label)}
              </span>
              <Button variant="primary" disabled={busy} onClick={confirmed}>
                {confirming === "server" ? texts.updateServerYes : texts.requestUpdateYes}
              </Button>
              <Button onClick={() => setConfirming("")}>{texts.cancel}</Button>
            </>
          )}
        </div>
        {result ? <p className="admin-result" role="status">{result}</p> : null}
        {error ? <Notice tone="error">{error}</Notice> : null}
      </section>
    );
  }

  /** Status, sessions and actions of one server; `children` (e.g. the log) follow once the status is known. */
  function AdminConsole({ panel, composer, actionsHeading, children }: AdminConsoleProps) {
    const status = usePanelField(panel, "status");
    const error = usePanelField(panel, "error");
    const needsLogin = usePanelField(panel, "needsLogin");
    const [target, setTarget] = useState(ADMIN_ALL);
    if (status === null) {
      return (
        <p className="admin-hint" role="status">
          {needsLogin ? "" : error ? texts.notReachable(error) : texts.loading}
        </p>
      );
    }
    return (
      <div className="admin-console">
        {error && !needsLogin ? <Notice tone="error">{texts.notReachable(error)}</Notice> : null}
        <StatusStrip status={status} />
        <SessionTable status={status} target={target} onTarget={setTarget} />
        <AdminActions
          panel={panel}
          status={status}
          target={target}
          onTarget={setTarget}
          composer={composer}
          heading={actionsHeading}
        />
        {children}
      </div>
    );
  }

  /** The live log of one server: filter, level, pause (and optionally clear). Follows the end unless paused. */
  function AdminLog({ panel, canClear = false }: { panel: string; canClear?: boolean }) {
    const dispatch = useReactLibDispatch();
    const log = usePanelField(panel, "log");
    const filterText = usePanelField(panel, "filterText");
    const level = usePanelField(panel, "level");
    const paused = usePanelField(panel, "paused");
    const error = usePanelField(panel, "error");
    const patch = (change: Partial<AdminPanel>): void => {
      dispatch(adminPanelPatched({ panel, patch: change }));
    };
    const shown = useMemo(
      () => log.filter((entry) => matchesLogFilter(entry, filterText, level)),
      [log, filterText, level],
    );
    const lines = useRef<HTMLDivElement>(null);
    // not scrollIntoView: that scrolls every scrollable ancestor too and pushes the status out of sight
    useEffect(() => {
      if (!paused && lines.current) lines.current.scrollTop = lines.current.scrollHeight;
    }, [shown, paused]);
    return (
      <section className="admin-log">
        <div className="admin-row">
          <h3 className="admin-heading">{texts.log}</h3>
          <SearchField
            id={`${panel}-log-filter`}
            label={texts.filter}
            placeholder={texts.filterPlaceholder}
            value={filterText}
            onChange={(value) => patch({ filterText: value })}
          />
          <Select
            id={`${panel}-log-level`}
            label={texts.level}
            value={level}
            onChange={(value) => patch({ level: value as AdminLogLevel })}
            options={[
              ["all", texts.levelAll],
              ["warnings", texts.levelWarnings],
            ]}
          />
          <Switch checked={paused} onChange={(on) => patch({ paused: on })}>
            {texts.pause}
          </Switch>
          {canClear && (
            <Button size="small" onClick={() => patch({ log: [] })}>
              {texts.clear}
            </Button>
          )}
          <span className="admin-count">
            {shown.length} / {log.length}
          </span>
        </div>
        {error ? <Notice tone="error">{texts.notReachable(error)}</Notice> : null}
        <div ref={lines} className="admin-lines" role="region" aria-label={texts.log} tabIndex={0}>
          {shown.map((entry) => {
            const build = `admin-build-${entry.buildClass || "unknown"}`;
            return (
              <div key={entry.id} className={`admin-line${isAlert(entry) ? " alert" : ""}`}>
                <span className="admin-time">{entry.time.slice(11)}</span>
                <span className="admin-level">{entry.level}</span>
                {entry.request ? (
                  <>
                    <span className={build}>{entry.user}</span>
                    <span>{entry.request}</span>
                    {entry.build ? <span className={build}>[Build {entry.build}]</span> : null}
                  </>
                ) : (
                  <span>{entry.text}</span>
                )}
                {entry.group !== undefined && (
                  <span className="admin-idle">idle x{entry.count}</span>
                )}
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  return { AdminConsole, AdminLog };
}
