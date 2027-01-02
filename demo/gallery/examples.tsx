// One live example per catalogue entry, keyed by its id.
import { useEffect, useRef, useState, type ReactNode } from "react";

import * as lib from "../../src/index.js";
import { createI18n, LanguageSwitcher } from "../../src/i18n/index.js";
import * as messages from "../../src/messages/index.js";
import { ShaderBackground, sceneOfDay } from "../../src/backgrounds/index.js";
import { Live, MENU, OPTIONS } from "./shared.js";
import { adminConsole, modeSet, paletteSet, useGalleryDispatch, useGallerySelector } from "./store.js";

/** Calls of helpers with their real results. */
const calls = (...lines: [string, unknown][]): ReactNode => (
  <ul className="calls">
    {lines.map(([call, result]) => (
      <li key={call}>
        {call} → {JSON.stringify(result)}
      </li>
    ))}
  </ul>
);

const row = (children: ReactNode): ReactNode => <div className="row">{children}</div>;

const scene = (sky: string, ground: string): string =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="640" height="400"><path fill="${sky}" d="M0 0h320v200H0z"/><circle fill="#ffd166" cx="240" cy="55" r="24"/><path fill="${ground}" d="M0 200l90-110 60 70 50-40 120 80z"/></svg>`)}`;

const picture = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="128" height="128" shape-rendering="crispEdges"><path fill="#888" d="M6 2h4v2H9v3h2v1h1v5h-1v1H5v-1H4V8h1V7h2V4H6z"/><path fill="#ddd" d="M5 9h6v4H5z"/></svg>',
)}`;

const i18n = createI18n({
  resources: { de: { translation: {} }, en: { translation: {} } },
  defaultLanguage: "de",
  supportedLanguages: ["de", "en"],
  storageKey: "gallery.language",
});
void i18n.init();

function Menu() {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  return (
    <>
      <lib.Button onClick={(event) => setAt({ x: event.clientX, y: event.clientY })}>Menü öffnen</lib.Button>
      {at && (
        <lib.ContextMenu x={at.x} y={at.y} title="Datei" onClose={() => setAt(null)}>
          <button type="button" role="menuitem" onClick={() => setAt(null)}>
            Umbenennen
          </button>
          <lib.ContextSubmenu label="Verschieben">
            <button type="button" role="menuitem" onClick={() => setAt(null)}>
              Archiv
            </button>
          </lib.ContextSubmenu>
          <lib.ContextMenuSeparator />
          <button type="button" role="menuitem" onClick={() => setAt(null)}>
            Löschen
          </button>
        </lib.ContextMenu>
      )}
    </>
  );
}

function Rows() {
  const [picked, setPicked] = useState<string[]>([]);
  const [order, setOrder] = useState(["Berlin", "Hamburg", "Köln"]);
  return (
    <div className="fill">
      <lib.StackList
        label="Orte"
        items={order.map((id) => ({ id, label: id, content: id }))}
        selected={picked}
        onSelectedChange={setPicked}
        onReorder={setOrder}
      />
    </div>
  );
}

function Picks() {
  const ids = ["Berlin", "Hamburg"];
  const [picked, setPicked] = useState<string[]>([]);
  const state = lib.selectionState(ids, picked);
  return (
    <div className="fill">
      {row(
        <>
          <lib.SelectionCheckbox label="Alle wählen" checked={state.checked} indeterminate={state.indeterminate} onChange={(on) => setPicked(lib.toggleAllSelected(picked, ids, on))} />
          {ids.map((id) => (
            <lib.SelectionCheckbox key={id} label={`${id} wählen`} checked={picked.includes(id)} onChange={(on) => setPicked(lib.toggleSelected(picked, id, on))} />
          ))}
        </>,
      )}
      <lib.BulkBar count={state.picked.length} onClear={() => setPicked([])}>
        <lib.Button size="small">Exportieren</lib.Button>
      </lib.BulkBar>
    </div>
  );
}

function ModalExample() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <lib.Button onClick={() => setOpen(true)}>Dialog öffnen</lib.Button>
      <lib.Modal id="gallery-modal" windowTitle="Bericht" open={open} onClose={close} labelledBy="gallery-modal-title">
        <lib.DialogFrame title="Bericht" titleId="gallery-modal-title" actions={<lib.Button onClick={close}>Schließen</lib.Button>}>
          <p>Der Bericht wurde erstellt.</p>
        </lib.DialogFrame>
      </lib.Modal>
    </>
  );
}

function Confirm() {
  const [open, setOpen] = useState(false);
  const [answer, setAnswer] = useState("");
  return (
    <>
      <lib.Button onClick={() => setOpen(true)}>Nachfragen</lib.Button>
      {answer}
      {open && (
        <lib.ConfirmView
          title="Wirklich senden?"
          text="Die Nachricht geht an alle."
          yesLabel="Senden"
          done={(yes) => {
            setAnswer(yes ? "gesendet" : "abgebrochen");
            setOpen(false);
          }}
        />
      )}
    </>
  );
}

function Toasts() {
  const dispatch = useGalleryDispatch();
  return row(
    <>
      <lib.Button onClick={() => dispatch(lib.showToast({ kind: "ok", text: "Gespeichert", autoHideMs: "auto" }))}>Toast</lib.Button>
      <lib.Button onClick={() => dispatch(lib.showBanner({ kind: "warning", text: "Keine Verbindung" }))}>Banner</lib.Button>
      <lib.ToastStack />
      <div className="fill">
        <lib.BannerStack />
      </div>
    </>,
  );
}

function Activity() {
  const dispatch = useGalleryDispatch();
  const sink = useRef(lib.createActivitySink(dispatch));
  return (
    <>
      <lib.Button onClick={() => void sink.current.track("Lade Daten", new Promise((done) => setTimeout(done, 6000)))}>6 s Arbeit starten</lib.Button>
      <lib.ActivityIndicator />
    </>
  );
}

const STEPS: lib.JobStep[] = [
  { label: "Herunterladen", status: "done", current: null, total: null, detail: "", duration_ms: 1200 },
  { label: "Bauen", status: "running", current: 3, total: 8, detail: "main.ts", duration_ms: null },
  { label: "Testen", status: "pending", current: null, total: null, detail: "", duration_ms: null },
];

function Jobs() {
  const dispatch = useGalleryDispatch();
  const view = useGallerySelector((state) => state[lib.REACT_LIB_STATE_KEY].jobs.view);
  return (
    <div className="fill">
      <lib.JobSteps steps={STEPS} />
      <lib.Button
        onClick={() =>
          dispatch(lib.jobViewSet({ snapshot: { job: 1, next: 1, title: "Build", running: false, ok: true, steps: STEPS, events: [] }, events: [], running: false, elapsed: 4200 }))
        }
      >
        Als Dialog zeigen
      </lib.Button>
      {view && <lib.JobProgress />}
    </div>
  );
}

function Updater() {
  const [open, setOpen] = useState<"" | "update" | "log">("");
  const entries = [{ group: "Galerie", date: "2026-12-31", title: "Neu", text: "Alle Bausteine auf einer Seite." }];
  return row(
    <>
      <lib.Button onClick={() => setOpen("update")}>Update</lib.Button>
      <lib.Button onClick={() => setOpen("log")}>Änderungen</lib.Button>
      {open === "update" && <lib.UpdateDialog info={{ state: "available", info: "Version 2 ist da.", notes: entries }} onClose={() => setOpen("")} />}
      {open === "log" && <lib.ChangelogDialog data={{ entries, hidden: false }} onClose={() => setOpen("")} />}
    </>,
  );
}

/** Paints the whole gallery, like the switch in its header. */
export function Theme() {
  const dispatch = useGalleryDispatch();
  const { mode, palette } = useGallerySelector((state) => state.theme);
  return row(
    <>
      <lib.ThemeToggle mode={mode} palette={palette} onChange={(next) => dispatch(modeSet(next))} />
      <lib.PaletteSelect mode={mode} palette={palette} onChange={(next) => dispatch(paletteSet(next))} />
    </>,
  );
}

function Login() {
  const { user, signOut } = lib.useAuth();
  return (
    <lib.LoginGate title="Meine App" loading={<lib.Spinner />}>
      <lib.Button onClick={() => void signOut()}>Abmelden ({user?.name})</lib.Button>
    </lib.LoginGate>
  );
}

function Admin() {
  const dispatch = lib.useReactLibThunk();
  useEffect(() => void dispatch(adminConsole.loadPanel("gallery")), [dispatch]);
  return (
    <div className="fill">
      <adminConsole.AdminConsole panel="gallery" composer={({ busy, label, onSend }) => <messages.MessageComposer busy={busy} label={label} onSend={onSend} />}>
        <adminConsole.AdminLog panel="gallery" />
      </adminConsole.AdminConsole>
    </div>
  );
}

function Hooks() {
  const [hits, setHits] = useState(0);
  lib.useShortcut("Mod+K", () => setHits((count) => count + 1));
  return <p>Strg/⌘ + K: {hits}×</p>;
}

function Clock() {
  const now = lib.useNow(1000);
  return <p>useNow: {new Date(now).toLocaleTimeString("de-DE")}</p>;
}

const code = (text: string): ReactNode => <pre className="calls">{text}</pre>;

export const EXAMPLES: Record<string, () => ReactNode> = {
  Button: () =>
    row(
      <>
        <lib.Button variant="primary">Speichern</lib.Button>
        <lib.Button>Abbrechen</lib.Button>
        <lib.Button variant="plain">Mehr</lib.Button>
        <lib.Button variant="danger-outline">Löschen</lib.Button>
        <lib.Button loading>Lädt</lib.Button>
        <lib.Button disabled>Gesperrt</lib.Button>
        <lib.Button progress={0.6}>Export</lib.Button>
      </>,
    ),
  IconButton: () =>
    row(
      <>
        <lib.IconButton icon="edit" label="Bearbeiten" />
        <lib.IconButton icon="refresh" label="Neu laden" text="Neu laden" />
        <lib.IconButton icon="trash" label="Löschen" className="danger-solid" />
      </>,
    ),
  Icons: () =>
    row(
      [lib.CheckIcon, lib.CloseIcon, lib.EditIcon, lib.ExitIcon, lib.GridIcon, lib.PanelIcon, lib.PlusIcon, lib.RefreshIcon, lib.ServerIcon, lib.SlidersIcon, lib.SwapIcon, lib.TerminalIcon, lib.TrashIcon, lib.WrenchIcon].map((Icon, at) => <Icon key={at} />),
    ),
  Chip: () => (
    <lib.Chip onRemove={() => undefined} removeLabel="Filter Audio entfernen">
      Audio
    </lib.Chip>
  ),
  ActionBar: () => (
    <div className="fill">
      <lib.ActionBar
        label="Auswahl"
        actions={[
          { id: "reload", icon: <lib.RefreshIcon />, label: "Neu laden", onClick: () => undefined },
          { id: "edit", icon: <lib.EditIcon />, label: "Umbenennen", onClick: () => undefined },
          { id: "remove", icon: <lib.TrashIcon />, label: "Entfernen", onClick: () => undefined },
        ]}
      />
    </div>
  ),
  ExternalLink: () => <lib.ExternalLink href="https://github.com/Neyu703/react-lib">react-lib auf GitHub</lib.ExternalLink>,
  Sheet: () => (
    <Live start={false}>
      {(open, set) => (
        <>
          <lib.Button onClick={() => set(true)}>Blatt öffnen</lib.Button>
          <lib.Sheet open={open} onClose={() => set(false)} title="Bericht">
            <p>Der Bericht wurde erstellt.</p>
          </lib.Sheet>
        </>
      )}
    </Live>
  ),
  UndoBar: () => (
    <div className="fill">
      <lib.UndoBar onUndo={() => undefined}>3 Einträge entfernt</lib.UndoBar>
    </div>
  ),
  List: () => (
    <Live start={false}>
      {(on, set) => (
        <div className="fill">
          <lib.ListGroup title="Darstellung" footer="Gilt nur auf diesem Gerät.">
            <lib.ListRow label="Farbthema" value="Nord" trailing="page" onClick={() => undefined} />
            <lib.SwitchRow label="Automatisch speichern" checked={on} onChange={set} />
            <lib.ListRow label="Zurücksetzen" onClick={() => undefined} />
          </lib.ListGroup>
        </div>
      )}
    </Live>
  ),
  DeleteButton: () => <lib.DeleteButton label="Eintrag löschen" onDelete={() => undefined} />,
  HoldButton: () => <Live start={0}>{(count, set) => <lib.HoldButton onConfirm={() => set(count + 1)}>Halten ({count})</lib.HoldButton>}</Live>,
  CopyButton: () => <lib.CopyButton text="react-lib" />,
  ContextMenu: () => <Menu />,
  SearchField: () => <Live start="">{(value, set) => <lib.SearchField id="g-search" label="Ort suchen" value={value} onChange={set} />}</Live>,
  Float: () => (
    <lib.Float label="Name">
      <input type="text" placeholder=" " />
    </lib.Float>
  ),
  Select: () => <Live start="week">{(value, set) => <lib.Select id="g-select" label="Zeitraum" value={value} onChange={set} options={OPTIONS} />}</Live>,
  PreviewSelect: () => (
    <Live start="week">
      {(value, set) => <lib.PreviewSelect id="g-preview" label="Zeitraum" value={value} onChange={set} onPreview={() => undefined} options={OPTIONS.map(([key, label]) => ({ value: key, label }))} />}
    </Live>
  ),
  Segmented: () => <Live start="week">{(value, set) => <lib.Segmented id="g-segmented" label="Zeitraum" value={value} onPick={set} options={OPTIONS} />}</Live>,
  Switch: () => (
    <Live<boolean> start>
      {(value, set) => (
        <lib.Switch checked={value} onChange={set}>
          Benachrichtigungen
        </lib.Switch>
      )}
    </Live>
  ),
  RulerDial: () => <Live start={40}>{(value, set) => <lib.RulerDial label="Gewicht" value={value} onChange={set} format={(kg) => `${kg} kg`} />}</Live>,
  Stepper: () => <Live start={3}>{(value, set) => <lib.Stepper label="Anzahl" value={value} min={0} max={10} onChange={set} />}</Live>,
  CompareSlider: () => (
    <Live start={50}>
      {(value, set) => <lib.CompareSlider label="Bearbeitung vergleichen" value={value} onChange={set} before={<img src={scene("#8a8f99", "#5b606b")} alt="unbearbeitet" />} after={<img src={scene("#4aa3ff", "#0b3d7a")} alt="bearbeitet" />} />}
    </Live>
  ),
  MorphMenu: () => (
    <Live start="">
      {(picked, set) =>
        row(
          <>
            <lib.MorphMenu label="Erstellen" items={MENU} onSelect={set} />
            <span>{picked}</span>
          </>,
        )
      }
    </Live>
  ),
  NumberField: () => (
    <Live<number | null> start={72.5}>
      {(value, set) => <lib.NumberField label="Gewicht (30 bis 250)" value={value} onChange={set} min={30} max={250} step={0.5} unit="kg" />}
    </Live>
  ),
  FileDrop: () => (
    <Live start="Noch nichts gewählt">
      {(value, set) => (
        <div className="fill">
          <lib.FileDrop label="CSV wählen oder hierher ziehen" accept=".csv" hint={value} onFiles={(files) => set(files.map((file) => file.name).join(", "))} />
        </div>
      )}
    </Live>
  ),
  Selection: () => <Picks />,
  ColorField: () => <Live start="#0067c0">{(value, set) => <lib.ColorField value={value} onChange={set} ariaLabel="Farbe" />}</Live>,
  DateField: () => <Live start="2026-12-31">{(value, set) => <lib.DateField value={value} onChange={set} />}</Live>,
  WeekField: () => <Live start="2026-W53">{(value, set) => <lib.WeekField value={value} onChange={set} />}</Live>,
  TimeField: () => <Live start="07:30">{(value, set) => <lib.TimeField value={value} onChange={set} />}</Live>,
  Datumshelfer: () =>
    calls(
      ['formatDate("2026-12-31")', lib.formatDate("2026-12-31")],
      ['addDays("2026-12-31", 1)', lib.addDays("2026-12-31", 1)],
      ['isoWeekOf("2026-12-31")', lib.isoWeekOf("2026-12-31")],
      ['nextMonday("2026-12-31")', lib.nextMonday("2026-12-31")],
    ),
  Dauer: () => calls(["formatDuration(3725)", lib.formatDuration(3725)], ["durationText(90)", lib.durationText(90)]),
  Tabs: () => (
    <lib.Tabs
      group="gallery-demo"
      label="Bereiche"
      slide="elastic"
      tabs={[
        { id: "general", label: "Allgemein" },
        { id: "log", label: "Protokoll", badge: 3 },
        { id: "off", label: "Gesperrt", disabled: true },
      ]}
    />
  ),
  Sidebar: () => (
    <Live start={false}>
      {(collapsed, set) => (
        <lib.Sidebar label="Navigation" collapsed={collapsed} onToggle={() => set(!collapsed)}>
          <lib.Tabs group="gallery-sidebar" label="Seiten" orientation="vertical" tabs={[{ id: "home", label: "Start", icon: <lib.GridIcon /> }, { id: "server", label: "Server", icon: <lib.ServerIcon /> }]} />
        </lib.Sidebar>
      )}
    </Live>
  ),
  Collapsible: () => (
    <Live start={false}>
      {(collapsed, set) => (
        <lib.Collapsible title="Details" collapsed={collapsed} onToggle={() => set(!collapsed)}>
          <p>Inhalt der Karte.</p>
        </lib.Collapsible>
      )}
    </Live>
  ),
  WizardSteps: () => <lib.WizardSteps steps={["Quelle", "Prüfung", "Import"]} current={1} />,
  SwipeRow: () => (
    <div className="fill">
      <lib.SwipeRow actions={[{ label: "Löschen", tone: "danger", onSelect: () => undefined }]}>
        <p>Nach links wischen</p>
      </lib.SwipeRow>
    </div>
  ),
  StackList: () => <Rows />,
  StatusPill: () =>
    row(
      (["ok", "warn", "fail", "neutral"] as const).map((tone) => (
        <lib.StatusPill key={tone} tone={tone}>
          {tone}
        </lib.StatusPill>
      )),
    ),
  InfoTip: () => (
    <p>
      Import <lib.InfoTip>Prüfe die Quelle vor dem Start.</lib.InfoTip>
    </p>
  ),
  RichText: () => <lib.RichText text={"**fett**, *kursiv*, `code`\n- eins\n- zwei"} />,
  EmptyState: () => (
    <lib.EmptyState title="Noch keine Einträge" icon={<lib.GridIcon />} action={<lib.Button variant="primary">Eintrag anlegen</lib.Button>}>
      Sobald du etwas anlegst, steht es hier.
    </lib.EmptyState>
  ),
  StatTile: () => (
    <lib.StatGrid>
      <lib.StatTile label="Builds" value={128} change={{ text: "12 mehr", direction: "up", good: true }} />
      <lib.StatTile label="Dauer" value="4,2" unit="min" change={{ text: "0,3 min länger", direction: "up", good: false }}>
        <lib.Sparkline label="Dauer" values={[3.1, 3.4, 3.2, 3.9, 4.2]} />
      </lib.StatTile>
      <lib.StatTile label="Fehler" value={0} change={{ text: "unverändert", direction: "same" }} />
    </lib.StatGrid>
  ),
  Sparkline: () => <lib.Sparkline label="Zugriffe" values={[3, 5, 4, null, 8, 6, 9, 12]} />,
  Spinner: () => row([<lib.Spinner key="big" />, <lib.Spinner key="small" small />]),
  ProgressBar: () => (
    <div className="fill">
      <lib.ProgressBar label="Export" value={60} />
      <br />
      <lib.ProgressBar label="Suche" />
    </div>
  ),
  Skeleton: () => (
    <div className="fill">
      <lib.SkeletonLines />
      <lib.SkeletonGrid rows={2} columns={3} />
    </div>
  ),
  EffectImage: () =>
    row(lib.RARITY_TIERS.slice(-4).map((tier) => <lib.EffectImage key={tier.id} src={picture} alt={tier.id} look={tier} />)),
  CoverGlow: () => (
    <lib.CoverGlow src={picture}>
      <img src={picture} alt="Cover" />
    </lib.CoverGlow>
  ),
  GlassSurface: () => (
    <div style={{ padding: 24, background: "linear-gradient(135deg, #0a6cff, #19c3a6)", borderRadius: 12 }}>
      <lib.GlassSurface>
        <p style={{ padding: "8px 24px" }}>Glas</p>
      </lib.GlassSurface>
    </div>
  ),
  ShaderBackground: () => (
    <div className="fill" style={{ position: "relative", height: 180, overflow: "hidden", borderRadius: 12 }}>
      <ShaderBackground scene={sceneOfDay(new Date()).id} />
    </div>
  ),
  Modal: () => <ModalExample />,
  ConfirmView: () => <Confirm />,
  Notice: () => (
    <div className="fill">
      {(["info", "ok", "warning", "error"] as const).map((tone) => (
        <lib.Notice key={tone} tone={tone}>
          {tone}
        </lib.Notice>
      ))}
    </div>
  ),
  Toasts: () => <Toasts />,
  ActivityIndicator: () => <Activity />,
  Jobs: () => <Jobs />,
  Updater: () => <Updater />,
  Theme: () => <Theme />,
  portalTheme: () => code('dispatch(portalThemeSet({ dialogMode: "float", attributes: {}, cssVariables: {} }))'),
  LoginGate: () => <Login />,
  AdminConsole: () => <Admin />,
  MessageComposer: () => (
    <div className="fill">
      <messages.MessageComposer busy={false} label="alle" onSend={() => Promise.resolve(true)} />
    </div>
  ),
  MessageText: () => <messages.MessageText formatted text={"**Hallo**, siehe https://example.com\n- eins"} />,
  Giphy: () =>
    row(
      <>
        <messages.GiphyAttribution />
        {code('<GiphyPicker apiKey={key} onSelect={(gif) => …} />\n<GiphyMessage reference={{ id, apiKey }} />')}
      </>,
    ),
  i18n: () => <LanguageSwitcher controller={i18n} label="Sprache" names={{ de: "Deutsch", en: "English" }} />,
  Interaktion: () => <Hooks />,
  "Zeit und Eingaben": () => <Clock />,
  Store: () => code("const store = createAppStore({ settings: settingsReducer });\nconst { useAppSelector } = createAppHooks<typeof store>();"),
  HTTP: () => code('const api = createApiClient({ tokenHeader: "X-Token", token: readLaunchToken() });\nawait api.get<Job>("/api/job");'),
  "Server-Verbindung": () => code("useServerLifeline({ ping: () => api.get(\"/api/ping\"), failures: 3 });"),
  Testhilfen: () => code('const { store } = renderWithStore(<App />, createTestStore());'),
};
