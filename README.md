# React-Lib (`@neyu703/react-lib`)

Gemeinsame Bausteine für React und React Native, dazu Redux-Module und SCSS. Diese Anleitung verwendet den veröffentlichten Tag `v0.17.0`. Die [Architekturdoku](docs/architecture.md) hält die Entscheidungen fest.

## Galerie: alles ansehen und ausprobieren

```powershell
pnpm gallery   # baut demo/gallery/out/index.html, eine Datei zum Öffnen im Browser
```

Jede Karte zeigt, auf welcher Plattform der Baustein läuft, ein Live-Beispiel (bei Bausteinen für beide Plattformen auch die native Darstellung), die Import-Zeile zum Kopieren und unter „Props und Typen“ die echten Deklarationen. Die Suche geht über Namen, Beschreibung und Exporte, die Effekt-Demo aus `demo/effects` ist eingebunden. Neue Exporte außerhalb von `src/fx` gehören in [`demo/gallery/catalog.ts`](demo/gallery/catalog.ts) und in diese README, sonst schlägt `src/__tests__/gallery.test.ts` fehl.

## Katalog: erst hier nachsehen, dann selbst bauen

Vor jeder eigenen Komponente, jedem Hook und jedem Helfer in einem React-Frontend hier prüfen, ob die Lib es schon kann. Alles kommt aus `@neyu703/react-lib`, Ausnahmen stehen im Text. Details und Verträge stehen in den verlinkten Abschnitten, die genauen Typen in `src/index.ts` bzw. `dist/index.d.ts`. **Neuen Export immer hier eintragen.**

| Plattform | Exporte |
|---|---|
| **React und React Native** | `ActionBar`, `BulkBar`, `Button`, `Chip`, `Collapsible`, `CompareSlider`, `EmptyState`, `ExternalLink`, `IconButton`, `ListGroup`, `ListRow`, `Loading`, `MorphMenu`, `Notice`, `NumberField`, `ProgressBar`, `RulerDial`, `SearchField`, `Segmented`, `Select`, `SelectionCheckbox`, `Sheet`, `Skeleton`, `SkeletonGrid`, `SkeletonLines`, `Spinner`, `StatGrid`, `StatTile`, `StatusPill`, `Stepper`, `Switch`, `SwitchRow`, `UndoBar`; Hooks und Helfer: `useInputBuffer`, `useInputQueue`, `useInterval`, `useNow`, `selectionState`, `toggleSelected`, `toggleAllSelected`, `moveBlock`, `shiftBlock`, `parseNumber`, `formatDuration`, `durationText`, `GERMAN_DURATION_UNITS`, `addDays`, `firstOfMonth`, `firstOfQuarter`, `formatDate`, `formatShort`, `isoWeekOf`, `MONTH_NAMES`, `mondayOf`, `mondayOfIsoWeek`, `nextMonday`, `pad`, `parseIso`, `toIso`, `WEEKDAY_NAMES`, `WEEKDAY_SHORT`, `weeksBetween` |
| **nur React Native** | `Field`, `Fold`, `configureNativeUi`, `useNativeUi`, `nativeStyles`, `withFeedback`, `withTint`, `usePresence`, `useReducedMotion`, `nativeColors` → [React Native](#react-native) |
| **nur React** | alles Übrige |

| Bereich | Exporte |
|---|---|
| Aktionen und Anzeige | `Button`, `IconButton` (+ `CheckIcon` … `WrenchIcon`), `DeleteButton` (zweiter Klick löscht), `HoldButton` (halten), `MorphMenu` (Knopf streckt sich zum Menü), `Chip`, `ActionBar`, `ExternalLink`, `SwipeRow`, `StackList` (+ `moveBlock`, `shiftBlock`), `StatusPill`, `Switch`, `InfoTip`, `WizardSteps`, `EmptyState`, `StatTile`/`StatGrid`, `Sparkline`, `RichText`, `CopyButton`, `Spinner`, `ProgressBar`, `Skeleton`/`SkeletonGrid`/`SkeletonLines`/`Ghost`/`Loading` → [Aktionen](#aktionen-und-anzeige), [Ladezustände](#ladezustände) |
| Layout und Navigation | `ListGroup`/`ListRow`/`SwitchRow` (Einstellungen), `Sidebar`, `Collapsible`, `Tabs` (Modul, auch als Ordner-Reiter, `slide="elastic"` dehnt die Markierung), `ContextSubmenu`, SCSS `clip-reveal` → [Aktionen](#aktionen-und-anzeige), [Tabs](#tabs-und-auswahl-speichern) |
| Eingabe und Auswahl | `SearchField`, `Stepper`, `RulerDial` (Zahlenlineal zum Wischen mit Schwung), `CompareSlider` (Vorher/Nachher, Linie schwingt nach), `SelectionCheckbox`/`BulkBar` (+ `selectionState`, `toggleSelected`, `toggleAllSelected`), `Select`, `Segmented`, `PreviewSelect`, `NumberField` (+ `parseNumber`), `FileDrop` (+ `acceptsFile`), `Float` (schwebendes Label), `ColorField` (Modul) → [Auswahl](#auswahl-suche-und-feldbeschriftung), [Farbauswahl](#farbauswahl) |
| Datum und Zeit | `DateField`, `WeekField`, `TimeField`, `CalendarPopover`, `Wheel`; Helfer `formatDate`, `formatShort`, `nextMonday`, `weeksBetween`, `firstOfMonth`, `firstOfQuarter`, `isoWeekOf`, `mondayOf`, `addDays`, `toIso`/`parseIso`, `MONTH_NAMES`, `WEEKDAY_NAMES` → [Datum](#datum-kalenderwoche-und-uhrzeit) |
| Flächen und Effekte | `CoverGlow`, `GlassSurface`, SCSS `glass`, `texture-grain`, `texture-dither`, `texture-ascii`, `gradient-wash` (auch als Klassen) |
| Effekte (Text, Animation, Komponenten, Micro, Hintergründe) | `src/fx`; Exporte je Gruppe und was noch fehlt: [docs/effects.md](docs/effects.md) |
| Pixelbild-Effekte | `EffectImage`, `RARITY_TIERS` (20 Seltenheiten), `MODIFIER_EFFECTS` (12 Muster), `shades` → [Pixelbild-Effekte](#pixelbild-effekte) |
| Overlays | `Sheet` (ohne Store, auf dem Handy von unten), `UndoBar`, `Float`, `ContextMenu`, `CalendarPopover`, `Modal`/`DialogFrame` (Modul `dialogs`), `morphDialog` (Dialog wächst aus dem Knopf), `ConfirmView` (Modul `confirm`) |
| Hooks | `useDismiss` (Außenklick/Escape), `useFocusScope`, `useInterval`, `useNow`, `useShortcut` (`"Mod+S"`), `useStickToEnd`, `useStoredState` (+ `readStored`/`writeStored`, JSON in `localStorage`), `useFlip`, `useOptimistic`, `useInputBuffer`, `useInputQueue`, `useSystemDark` (Modul `theme`), `useAuth`, `useServerLifeline` → [Hilfsfunktionen](#hilfsfunktionen-hooks-und-store) |
| Helfer | `copyText`, `formatDuration`, `durationText`, `createApiClient`/`ApiError`/`readLaunchToken` (JSON-Client lokaler Programme), `errorMessage`, `blockNativeContextMenu`, `motionMs` |
| Redux-Module (je mit Slice und Handler) | `auth` (Microsoft-Anmeldung, `LoginGate`), `dialogs`, `confirm`, `tabs`, `colorField`, `theme` (`PaletteSelect`, `ThemeToggle`, `PALETTES`), `portalTheme`, `jobs` (`JobProgress`, `JobSteps`), `updater` (`UpdateDialog`, `ChangelogDialog`), `feedback` (`BannerStack`, `ToastStack`, `Notice`), `activity` (`ActivityIndicator`), `adminConsole` → [Redux](#redux-und-app-handler), [Module](#module-einbinden) |
| Store | `createAppStore`, `createAppHooks`, `configureReactLib`, `createReactLibReducers`, `REACT_LIB_STATE_KEY` |
| Mehrsprachigkeit | `createI18n`, `LanguageSwitcher` → [i18n](#mehrsprachigkeit-i18n) |
| Stile | `base.css`/`styles.css` oder SCSS `scss/base`, `scss/styles`, `scss/mixins` (`title`, `body`, `card`, `tile`, `ellipsis`, `flex-row` …), Tokens als CSS-Variablen → [Stile](#stile) |
| Hintergründe | `ShaderBackground`, `SCENES`, `sceneOf`, `sceneOfDay` aus `@neyu703/react-lib/backgrounds` → [Hintergründe](#animierte-hintergründe) |
| Nachrichten | `MessageComposer`, `MessageText`, `GiphyMessage`, `GiphyPicker` aus `@neyu703/react-lib/messages` (+ `messages.css`) |
| Tests | `renderWithStore`, `renderHookWithStore`, `createTestStore`, `resetReactLib`, `fakeAuthApi`, `FakeEventSource`, `installDomStubs` aus `@neyu703/react-lib/testing` → [Tests](#tests) |
| Konfiguration | `tsconfig.base.json` zum Erweitern |

Seltener gebraucht, der Vollständigkeit halber:

| Gruppe | Exporte |
|---|---|
| Actions und Selektoren | `adminLogAppended`, `adminPanelPatched`, `adminSignedIn`, `selectAdminPanel`, `matchesLogFilter`, `taskStarted`, `taskSlow`, `taskEnded`, `themeModule`, `subscribeToSystemTheme`, `DEFAULT_API_TEXTS` |
| Nachrichten prüfen und lesen (`/messages`) | `prepareMessage`, `readImage`, `fetchImage`, `editorText`, `messageInlineParts`, `messagePlainText`, `messageLinks`, `firstPreviewLink`, `LIST_ITEM`, `MessageLinkPreview`, Grenzen `MAX_MESSAGE_CHARS`, `MAX_RICH_TEXT_CHARS`, `MAX_IMAGE_BYTES`, `ACCEPTED_IMAGES` |
| Giphy (`/messages`) | `searchGiphy`, `lookupGif`, `validGiphyKey`, `MAX_GIPHY_QUERY_CHARS`, `GiphyAttribution`, `GiphySource` |

Die Nachrichtenbausteine liegen im Paketeinstieg `./messages` und verwenden `./messages.css`. Der Editor liefert Text und optional ein Bild oder eine GIF-ID an den Sendehandler der App. Die Anzeige bekommt Handler für das Öffnen von Links und das Laden der Vorschau. Nach Änderungen an den Nachrichtenbausteinen `pnpm build` ausführen und die Frontend-Abhängigkeiten neu installieren.

**Einbindung:** Apps ziehen einen Tag, der neueste ist `github:Neyu703/react-lib#v0.17.0`. Neue Lib-Hooks stehen einer App also erst nach Tag, Push und angehobenem Pin zur Verfügung. Während der Entwicklung geht auch ein lokaler `file:`-Pfad (Änderungen nach `pnpm build` und `pnpm install --offline` sichtbar).

## Einstieg für Menschen und Agenten

1. Im Ziel-Frontend `package.json` und `pnpm-lock.yaml` öffnen. Den installierten Lib-Tag und den vorhandenen Store prüfen.
2. Den passenden Baustein in der Tabelle wählen. Beim Einbau in eine vorhandene App die Datei mit deren Einstieg, Store oder API-Client weiterverwenden.
3. Den Verhaltensvertrag des Bausteins prüfen. Dazu gehören das Format der Werte, die Pflicht-Props, die benötigten Slices und die App-Handler. Bei Abweichungen ist die Typdeklaration des installierten Tags maßgeblich. Im Lib-Checkout zeigen `src/index.ts` und die jeweiligen `src/modules/*/index.ts` die öffentlichen Exporte.
4. Den Build und die betroffenen App-Tests ausführen. Im Browser die konkrete Aktion, ihre Tastaturbedienung und die verwendete Palette prüfen. Bei Tabs oder Dialogpositionen auch einen Neustart prüfen, wenn die App diese speichert.

| Aufgabe | Nachschlagen |
|---|---|
| Neue App oder erste Komponente | [Installation und Schnellstart](#installation-und-schnellstart) |
| Button, Eingabe, Auswahl, Datumsfeld, Platzhalter | [Komponenten ohne Redux](#komponenten-ohne-redux) |
| Tabs, Dialoge, Farben, Fortschritt, Update | [Redux und App-Handler](#redux-und-app-handler), dann das Rezept unter [Module einbinden](#module-einbinden) |
| Microsoft-Anmeldung und Abmelden | [Anmeldung](#anmeldung) |
| Sass, Tokens, eigenes Theme oder statische Seite | [Stile](#stile) |
| App-Tests, Fehlerdiagnose und Veröffentlichung | [Tests](#tests), [Fehlerdiagnose](#fehlerdiagnose), [Entwickeln und versionieren](#entwickeln-und-versionieren) |

## Installation und Schnellstart

Voraussetzung ist ein React-19-Frontend mit pnpm und einem Browser-Build für ESM. Die Lib nutzt React aus der App. Redux Toolkit 2 und React Redux 9 müssen als Peer-Abhängigkeiten auflösbar sein. Der Import aus dem Paketeinstieg setzt eine Browser-Umgebung voraus. Bei serverseitigem Rendering den Einstieg erst auf dem Client laden.

Im Frontend-Verzeichnis installieren. Das GitHub-Repository ist öffentlich.

```powershell
pnpm add "github:Neyu703/react-lib#v0.17.0"
```

Dieses Beispiel kann als `App.tsx` in einer vorhandenen React-App gerendert werden. Die Eingabe führt ihren Wert in der App.

```tsx
import { useState } from "react";
import { SearchField, StatusPill } from "@neyu703/react-lib";
import "@neyu703/react-lib/base.css";
import "@neyu703/react-lib/styles.css";

export default function App() {
  const [query, setQuery] = useState("");
  const stores = ["Berlin", "Hamburg", "Köln"];
  const matches = stores.filter((store) => store.toLowerCase().includes(query.toLowerCase()));

  return (
    <main className="container">
      <SearchField id="store-query" label="Ort suchen" placeholder="z. B. Köln"
        value={query} onChange={setQuery} />
      <StatusPill live tone={matches.length ? "ok" : "neutral"}>{matches.length} Treffer</StatusPill>
      <ul>{matches.map((store) => <li key={store}>{store}</li>)}</ul>
    </main>
  );
}
```

Sass-Projekte binden stattdessen die [SCSS-Einstiege](#stile) im zentralen Stylesheet ein. Für `LoginGate`, `Tabs`, `Modal`, `ColorField` und andere zustandsgebundene Module folgt der [Store-Aufbau](#redux-und-app-handler).

## React Native

Bausteine für beide Plattformen heißen gleich und nehmen dieselben Props. Darunter hat jede Plattform ihre eigene Darstellung, eine Web-App lädt also kein React Native mit.

| Bereich im Code | Inhalt | Darf importieren |
|---|---|---|
| `src/shared` | Props (`contracts.ts`), Standardtexte, Paletten, Hooks und Helfer ohne Oberfläche | nur React |
| `src/native` | Darstellung mit React Native | `shared`, React Native |
| übriges `src` (Bausteine in `src/web/<Thema>`) | Darstellung mit HTML und SCSS, Redux-Module | `shared`, Web-Pakete |

`src/__tests__/moduleBoundaries.test.ts` prüft diese Grenzen.

| Import | Ergebnis |
|---|---|
| `@neyu703/react-lib` | in Metro (Android, iOS) nativ, in Vite und anderen Web-Builds die Web-Darstellung |
| `@neyu703/react-lib/native` | immer nativ, für Apps, die im Browser mit react-native-web laufen |
| `@neyu703/react-lib/native/Button` | ein einzelner Baustein. Metro packt sonst alles ein, was der Einstieg erreicht |
| `@neyu703/react-lib/native/palettes` | `PALETTES` und `nativeColors(palette, "dark")` |

Aussehen und Icons kommen aus der App, am Anfang und bei jedem Themenwechsel. Ein eigenes Farbobjekt so lange wiederverwenden, bis sich eine Farbe ändert: Die Stile werden je Objekt einmal gebaut.

```tsx
import { useLayoutEffect } from "react";
import { Button, configureNativeUi } from "@neyu703/react-lib/native";
import { nativeColors, PALETTES } from "@neyu703/react-lib/native/palettes";
import { AppIcon } from "./AppIcon"; // zeichnet { name, size, color } mit den Icons der App

const dark = nativeColors(PALETTES[2]!, "dark", { overlay: "rgba(0,0,0,0.6)" });

export function Screen({ bottomInset, save }: { bottomInset: number; save: () => void }) {
  useLayoutEffect(() => configureNativeUi({ colors: dark, Icon: AppIcon, bottomInset }), [bottomInset]);
  return <Button variant="primary" onClick={save}>Speichern</Button>;
}
```

- **Icons:** `icon` nimmt einen Namen aus den Icons der App oder ein eigenes Element. Die Lib selbst fragt nach `clear`, `close`, `search`, `expand`, `open`, `check`, `info`, `ok`, `warning` und `error`. Geprüfte Namen: `declare module "@neyu703/react-lib/native" { interface IconNames extends Record<MeineIcons, true> {} }`.
- **`bottomInset`** hält ein `Sheet` von der Systemleiste frei, meist aus `react-native-safe-area-context`.
- **`texts`** (`close`, `clearSearch`, `undo`, `loading`, `less`, `more`, `fold`, `clearSelection`) übersetzt die eigenen Wörter der Teile an einer Stelle; vorbelegt ist Deutsch. Ein Prop wie `closeLabel` geht vor, nicht genannte Wörter bleiben, wie sie sind.
- **Große Systemschrift:** Ab 130 % dürfen Texte in `Button`, `ListRow`, `Select` und `Segmented` umbrechen, statt abgeschnitten zu werden; in `ListRow` und `Select` rückt der Wert unter die Beschriftung.
- **Nur nativ:** `scale` an `Button`, `Select`, `Segmented` und `ProgressBar` für eine vom Nutzer gewählte Größe, `style` an `Button` und `IconButton`, `tinted` an `IconButton`.
- **Anders als im Web:** `Collapsible` zeigt den Titel immer, die ganze Titelzeile klappt. `Stepper` zählt beim Loslassen, damit Scrollen nichts verstellt.
- **Nur im Web:** `step` am `NumberField` (Pfeiltasten), `Ghost`, `className`, `ref`, die nativen HTML-Props sowie `badge`, `done`, `progress` und `onCancel` am `Button`.
- **Eigene Teile im selben Look:** `nativeStyles((colors) => StyleSheet.create({ … }))` baut einen Hook mit gemeinsamem Zwischenspeicher, `useNativeUi()` liefert Farben und Icon-Komponente. `withFeedback(style)` und `withTint(style, aktiv)` geben einem `Pressable` das Druckgefühl der Lib, `Fold` klappt Inhalt auf und zu, ohne dass etwas springt, `usePresence(offen)` hält Inhalte bis zum Ende der Schließbewegung im Baum, `useReducedMotion()` folgt der Systemeinstellung.
- **Tests:** Jest mit `jest-expo` löst den Einstieg von selbst auf. `@neyu703` muss in `transformIgnorePatterns` ausgenommen sein, weil die Lib ESM ist.

## Komponenten ohne Redux

Alle folgenden Exporte kommen direkt aus `@neyu703/react-lib`. Werte aus einem Eingabefeld gehen über den Callback zurück an die App. Eine eindeutige `id` und eine sichtbare oder zugängliche Beschriftung helfen bei Tastaturbedienung und Komponententests.

### Aktionen und Anzeige

| Export | Einsatz und Vertrag |
|---|---|
| `Button` | Textbutton. `variant` ist `primary`, `secondary` (Standard), `plain` (nur Text), `danger` (gefüllt) oder `danger-outline`. `size` ist `normal`, `small` oder `big`. `badge="attention"` (Warnrand, pulsierender Punkt: hier gibt es zu tun) oder `"ready"` (grüner Punkt: sofort startbar). Mit `aria-pressed` wird er zum Umschalter. Zustände: Hover, gedrückt, umgeschaltet, Tastaturfokus, deaktiviert. Native Button-Props gelten weiter. Standardtyp ist `button`. Für ein Formular gezielt `type="submit"` setzen. `loading` zeigt einen Spinner über dem Text, setzt `aria-busy` und `aria-disabled` und schluckt Klicks und Absenden; der Button bleibt fokussierbar und gleich breit. |
| `IconButton` | Pflicht-Props `icon` und `label`. `label` ist zugänglicher Name und Tooltip. `text` ergänzt sichtbaren Text. `IconName` erlaubt `edit`, `trash`, `save`, `close`, `plus`, `swap`, `refresh`, `exit`, `terminal`, `sliders`, `panel`, `wrench`, `grid` und `server`. Gestaltungsklassen sind etwa `primary` und `danger-solid`. Hover, gedrückt, `aria-pressed` (Umschalter), Fokus und deaktiviert wie beim `Button`. |
| Icons | `CheckIcon`, `CloseIcon`, `EditIcon`, `ExitIcon`, `GridIcon`, `PanelIcon`, `PlusIcon`, `RefreshIcon`, `ServerIcon`, `SlidersIcon`, `SwapIcon`, `TerminalIcon`, `TrashIcon` und `WrenchIcon` können direkt in eigener Darstellung verwendet werden. Bei einer Aktion die Beschriftung am Button anbringen. |
| `Sidebar` | Einklappbare Seitenleiste: Umschalter oben, darunter die Navigation, meist `<Tabs orientation="vertical" … />` mit `icon` je Tab. Pflicht-Props `label`, `collapsed` und `onToggle`; der Zustand gehört der App (z. B. in `localStorage` oder Redux). Eingeklappt bleiben nur die Icons, unter 640 px immer. Texte über `toggleText`, `collapseLabel` und `expandLabel`. Breiten über `--sidebar-width` und `--sidebar-width-collapsed`. Auch eingeklappt behalten die Tabs ihre Namen für Screenreader. |
| `StatusPill` | Kurzer Status mit Inhalt und `tone="ok"`, `"warn"`, `"fail"` oder `"neutral"`. `live` setzt `role="status"`, etwa für ein Ergebnis nach einem Abruf. |
| `Switch` | Schalter mit Text: eine Checkbox mit `role="switch"` in einem `label.switch`. `checked` und `onChange(an)` sind Pflicht, `id`, `title` und `className` optional. Farben aus `--tint`, `--separator` und `--bg-card`. `disabled` sperrt ihn. |
| `Chip` | Etwas Gewähltes, etwa ein aktiver Filter. Text als Kind, ein Druck ruft `onRemove`. `removeLabel` sagt, was der Druck bewirkt. |
| `ActionBar` | Gleich breite Aktionen mit Symbol über Text: `label` und `actions` (`id`, `label`, `icon`, `onClick`, `disabled`). `disabled` sperrt alle. |
| `ExternalLink` | Unterstrichener Link mit `href`, öffnet einen neuen Tab, nativ den Browser. |
| `Sheet` | Modaler Dialog ohne Store: `open`, `onClose`, `title`. Unter 600 px sitzt er am unteren Rand. Escape, die Zurück-Taste und ein Druck daneben schließen. `tall` für Inhalte, die selbst scrollen. Für schwebende, verschiebbare Dialoge `Modal` nehmen. |
| `UndoBar` | Sagt, was entfernt wurde, und holt es mit `onUndo` zurück (`undoLabel`). Ohne Zeitgeber, die App blendet sie aus. |
| `ListGroup`, `ListRow`, `SwitchRow` | Einstellungen in Gruppen mit `title` und `footer`. `ListRow` zeigt `label` und `value`; `trailing="page"` öffnet eine Seite, `"chosen"` und `"unchosen"` machen sie zur Auswahl aus mehreren, ohne `trailing` ist sie eine Aktion, ohne `onClick` nur Anzeige. `SwitchRow` schaltet mit `checked` und `onChange`. `icon` mit `iconColor` als Kachel davor. |
| `DeleteButton` | Löscht erst beim zweiten Klick: der erste zeigt `armedText` (Standard „Löschen?"), Verlassen nimmt ihn zurück. `label` ist der Name des Papierkorb-Buttons, `onDelete` Pflicht, `className` gilt für beide Zustände. Auch Escape nimmt die Rückfrage zurück, ohne einen umgebenden Dialog zu schließen. |
| `Collapsible` | Einklappbare Karte: Inhalt faltet sich über die Zeilenhöhe zu, Titel und Pfeil bleiben. Gesteuert über `collapsed` und `onToggle`, den Zustand speichert die App. `title`, `id`, `className`, `toggleLabel`, `onMouseOver` und `onMouseOut` optional. Dauer und Verlauf aus `--motion` und `--motion-ease`. |
| `useDismiss` | Hook für eigene Popover: Ist `open` gesetzt, ruft er `close()` bei einem Zeigerdruck außerhalb von `popoverRef` und `anchorRef` sowie bei Escape. Escape stoppt die Weitergabe, damit ein umgebender Dialog offen bleibt. |
| `ContextMenu` | Rechtsklick-Menü an `x` und `y` mit `onClose`. Kinder sind Buttons mit `role="menuitem"` und `ContextMenuSeparator`. Schließt bei Klick daneben, Escape und Fensterfokus-Verlust und bleibt im Fenster. `title`, `id`, `titleId` und `className` optional. Das Menü heißt wie sein Titel. Escape schließt nur das Menü, nicht den Dialog darum. |
| `InfoTip` | Kleiner visueller Infohinweis neben einer Überschrift, sichtbar bei Hover, Tastaturfokus und Antippen; Escape, zweites Tippen oder Tippen daneben blendet ihn aus. Pflichtangaben und Formularfehler zusätzlich direkt im Formular anzeigen. |
| `WizardSteps` | Zeigt `steps: string[]` an. `current` ist nullbasiert. Die App steuert Weiter, Zurück und Validierung. Unter 700 px stehen nur die Nummern da, die Namen bleiben für Screenreader. |
| `EmptyState` | Leerer Zustand einer Liste oder Seite: `title` Pflicht, dazu Text als Kinder, `icon` und `action` (der nächste Schritt). `level` setzt die Überschriftenebene (Standard 3). |
| `StatTile`, `StatGrid` | Kennzahl mit `label`, `value`, optional `unit` und `change` (`text`, `direction`, `good`). Der Text der Veränderung muss ohne Pfeil und Farbe verständlich sein. Kinder stehen unter der Zahl, etwa eine `Sparkline`. `StatGrid` stellt so viele Kacheln nebeneinander, wie passen. |
| `Sparkline` | Verlaufslinie ohne Achsen aus `values` (älteste zuerst, `null` ist eine Lücke). `label` ist Pflicht, Screenreader hören dazu letzten, kleinsten und größten Wert (`format`, `describe`). Füllt die Breite, Höhe per CSS. |
| `NumberField` | Zahl tippen mit sichtbarem `label`, `unit`, `min`, `max` und `step` (Pfeiltasten). Nimmt Komma und Punkt, „1.234,5“ auch mit Tausenderpunkt; ein einzelner Punkt trennt Nachkommastellen. `onChange` liefert `null`, solange der Text ungültig oder außerhalb der Grenzen ist. Die Meldung erscheint erst nach dem Verlassen des Felds. |
| `FileDrop` | Fläche zum Wählen (Klick, Tastatur) und Hineinziehen von Dateien. `onFiles` bekommt nur Dateien, die zu `accept` passen, nie eine leere Liste. `multiple`, `hint`, `error`, `disabled` und `busy` optional. Größe und Inhalt prüft die App. |
| `RichText` | Zeigt `text` als sichere Markdown-Teilmenge: Absätze, `**fett**`, `*kursiv*` bzw. `_kursiv_`, `` `Code` ``, Aufzählungen mit `- ` oder `1. `. Kein HTML, der Text wird nie als Markup eingefügt. `className` optional. Typ `RichTextProps`. |

```tsx
import { Button, IconButton, InfoTip, WizardSteps } from "@neyu703/react-lib";

export function Actions({ save, reload }: { save: () => void; reload: () => void }) {
  return (
    <section>
      <h2>Import <InfoTip>Prüfe die Quelle, bevor der Import startet.</InfoTip></h2>
      <WizardSteps steps={["Quelle", "Prüfung", "Import"]} current={1} />
      <IconButton icon="refresh" label="Quelle neu laden" text="Neu laden" onClick={reload} />
      <Button variant="primary" onClick={save}>Speichern</Button>
    </section>
  );
}
```

### Pixelbild-Effekte

`EffectImage` färbt **ein** Pixelbild zur Laufzeit in Seltenheiten und Modifier um. Es gibt keine Bilddateien je Variante. Stile aus `styles.css`, kein Redux.

```tsx
import { EffectImage, MODIFIER_EFFECTS, RARITY_TIERS, shades, type EffectLook } from "@neyu703/react-lib";

const gold = RARITY_TIERS.find((tier) => tier.id === "gold");
// eigene Effekte sind reine Daten
const slime: EffectLook = { pattern: "drip", colours: shades("#2ad18a") };

export function Loot({ icon }: { icon: string }) {
  return <EffectImage src={icon} alt="Goldener Trank mit Schleim" look={gold} modifier={slime} />;
}
```

| Prop | Vertrag |
|---|---|
| `src` | Ein Bild mit harten Kanten und transparentem Hintergrund. Halb transparente Pixel unter 50 % fallen weg. Fremde Herkunft braucht CORS. |
| `alt` | Pflicht, leer für reine Deko. Wenn der Effekt etwas bedeutet, hier benennen. |
| `look` | `EffectLook`: `pattern`, fünf Farben von dunkel nach hell, optional `accents` (zwei feste Farben bei `waves`, `rays`, `rim`, `rings`, `veins`, `split`) und `shape` (`bars`, `slants`, `dots`, `chevrons`, `checks`), damit sich Stufen auch ohne Farbe unterscheiden. |
| `modifier` | Modifier-Muster (`drip`, `cap`, `sparks` …) über `look` oder allein. |
| `resolution` | Längste Seite, mit der gerechnet wird (Standard 128). Größere Bilder werden verkleinert. |
| `className` | Darüber die Anzeigebreite setzen, die Höhe folgt. |

Ohne `look` und `modifier`, während des Ladens und wenn die Pixel nicht lesbar sind, steht das unveränderte Bild da. Alle Effekte laufen über einen Zeitgeber (8 Schritte in 1,2 s), der in verdeckten Tabs pausiert. Bei `prefers-reduced-motion` oder `data-motion="off"` stehen sie still. Auf zwei Bilder gleicher Größe wirkt dasselbe Muster gleich, weil es allein von Position und Farbrang abhängt.

### Auswahl, Suche und Feldbeschriftung

| Export | Einsatz und Vertrag |
|---|---|
| `SearchField` | `id`, `label`, `value` und `onChange(value)`. `placeholder` übernimmt standardmäßig `label`, `clearLabel` benennt den Knopf zum Leeren. Leeren und Escape bei gefülltem Feld melden `""`. Debounce und Serverabfragen organisiert die App. |
| `Select` | Native Auswahl mit `id`, `label`, `value`, `onChange(value)` und `options` als Liste aus `[Wert, Text]`. Unterstützt `disabled` und `className`. |
| `Segmented` | Kurze Auswahl mit bis zu acht Optionen. `options` enthält `[Wert, Text, Tooltip?]`. `onPick(wert)` meldet die Wahl. `id`, `label` und `value` sind Pflicht. |
| `PreviewSelect` | `options` enthält Objekte mit `value` und `label`. `onPreview(wert)` meldet den Eintrag unter Maus oder Tastatur. `onChange(wert)` übernimmt eine bestätigte Auswahl. Beim Schließen meldet `onPreview(null)` das Ende der Vorschau. |
| `Float` | Umhüllt ein Eingabefeld mit einer schwebenden Beschriftung. Ein normales Text- oder Zahlenfeld braucht `placeholder=" "`. Bei einer Auswahl sitzt die Beschriftung oben. `required`, `missing` und `always` steuern die Darstellung. Die Gültigkeit des Feldes prüft die App. |

```tsx
import { useState } from "react";
import { Float, PreviewSelect, Segmented, Select } from "@neyu703/react-lib";

export function DisplaySettings() {
  const [mode, setMode] = useState("system");
  const [range, setRange] = useState("week");
  const [palette, setPalette] = useState("blue");
  const [preview, setPreview] = useState<string | null>(null);

  return (
    <section>
      <Segmented id="mode" label="Darstellung" value={mode} onPick={setMode}
        options={[["system", "System", "Folgt dem Betriebssystem"], ["dark", "Dunkel"]]} />
      <Float label="Zeitraum">
        <Select id="range" label="Zeitraum" value={range} onChange={setRange}
          options={[["week", "Woche"], ["month", "Monat"]]} />
      </Float>
      <PreviewSelect id="palette" label="Palette" value={palette} onChange={setPalette}
        options={[{ value: "blue", label: "Blau" }, { value: "green", label: "Grün" }]}
        onPreview={setPreview} />
      <p>Aktuelle Vorschau: {preview ?? palette}</p>
    </section>
  );
}
```

`Select` reicht Attribute wie `aria-describedby` und `aria-invalid` an das native Feld durch. Die optionale dritte Angabe einer Option sperrt diese. Damit kann eine App etwa einen ungültigen gespeicherten Wert als `["old", "Ungültiger Dateiwert", true]` anzeigen und gleichzeitig eine gültige Korrektur erlauben.

### Datum, Kalenderwoche und Uhrzeit

| Export | Einsatz und Vertrag |
|---|---|
| `DateField` | Sichtbar `TT.MM.JJJJ` mit Kalender, im App-State `YYYY-MM-DD` oder `""`. `value` und `onChange` sind Pflicht. `id`, `min` als ISO-Datum, `required` und `disabled` sind optional. |
| `WeekField` | Sichtbar etwa `KW 47/2026`, im App-State `2026-W47` oder `""`. `min` hat ebenfalls das Wochenformat. Die übrigen Props entsprechen `DateField`. |
| `TimeField` | Auswahl über Stunden- und Minutenräder. `value` ist `HH:MM` oder `""`. `name` und `required` sind optional. `id` und `disabled` sind ebenfalls optional. Per Tastatur geöffnet, steht der Fokus auf dem Stundenrad und geht danach ans Feld zurück. |
| `CalendarPopover` | Für einen eigenen Kalender-Trigger. Erwartet `popoverRef`, `position`, `value` als ISO-Datum, `label` und `onPick(iso)`. `min` sperrt frühere Daten, `required` blendet „Leeren“ aus. `weekly` markiert die ganze Woche. Der Callback liefert weiter ein Datum. Öffnen, Schließen und Positionieren gehören zum eigenen Trigger. |
| `Wheel` | Endlosrad für Werte von `0` bis `count - 1`. Erwartet `count`, `value`, `label` und `onSelect(number)`; `format(number)` beschriftet die Werte selbst (ohne Angabe zweistellig). Wischen mit Finger oder Stift scrollt der Browser, mit der Maus wird gezogen. Tastatur: ↑/↓, Bild auf und ab (5), Pos1 und Ende. |

`min` sperrt zu frühe Einträge im Kalender. Fachliche Grenzen, auch bei manuell eingetippten Werten, am Formular und am API-Eingang prüfen.

```tsx
import { useState } from "react";
import { DateField, Float, TimeField, WeekField } from "@neyu703/react-lib";

export function SchedulingFields() {
  const [date, setDate] = useState("2026-11-20");
  const [week, setWeek] = useState("2026-W47");
  const [time, setTime] = useState("06:00");

  return (
    <section>
      <Float label="Datum"><DateField id="day" value={date} onChange={setDate} /></Float>
      <Float label="Woche"><WeekField id="week" value={week} onChange={setWeek} /></Float>
      <Float label="Beginn"><TimeField name="start" value={time} onChange={setTime} /></Float>
    </section>
  );
}
```

Für Berechnungen mit gültigen Werten stehen `parseIso` und `toIso` für lokale Kalendertage, `addDays` für Tagesabstände, `mondayOf` für den Wochenbeginn, `isoWeekOf` und `mondayOfIsoWeek` für die ISO-Woche sowie `pad` für die zweistellige Darstellung bereit. `isoWeekOf("2026-11-20")` ergibt `"2026-W47"`. `mondayOfIsoWeek("2026-W47")` ergibt `"2026-11-16"`.

### Ladezustände

- `Loading` tauscht bei `loading={true}` die Kinder gegen `fallback`. Mit `label` bekommt der Ladezustand eine passende Ansage.
- `Skeleton` ist ein Block mit `width`, `height`, `radius`, `circle`, `className` und `style` nach Bedarf. Zahlen für Größen stehen für Pixel, Strings für CSS-Längen.
- `SkeletonLines` simuliert Textzeilen mit `lines` und `lastWidth`. `SkeletonGrid` nutzt `rows`, `columns` und `cellHeight` für Listen oder Tabellen.
- `Ghost` hält die Struktur seiner Kinder als ausgeblendeten und inaktiven Platzhalter im Layout. Die Kinder werden dabei gerendert. Für Komponenten mit Nebenwirkungen einen einfachen Skeleton-Fallback verwenden.

```tsx
import { Loading, SkeletonGrid } from "@neyu703/react-lib";

export function StoreList({ busy, stores }: { busy: boolean; stores: string[] }) {
  return (
    <Loading loading={busy} label="Orte werden geladen"
      fallback={<SkeletonGrid rows={4} columns={2} cellHeight={32} />}>
      <ul>{stores.map((store) => <li key={store}>{store}</li>)}</ul>
    </Loading>
  );
}
```

### Sofort-Rückmeldung und Bewegung

| Export | Einsatz und Vertrag |
|---|---|
| `useOptimistic()` | Zeigt die Wirkung einer Anfrage sofort: `props` (`ref`, `className`, `style`, `onAnimationEnd`) auf das Element legen, `run(anfrage, leave?)` startet die Anfrage. Mit `leave` blendet das Element sofort aus. Ein Fehlschlag (`null`, `ok: false` oder eine Ausnahme) bringt es mit rotem Blinken zurück. `Track` ist der Typ von `run`, `OptimisticProps` der von `props`. Die Stile `.is-leaving` und `.is-rollback` stehen in `styles.css`. |
| `useFlip(container, token)` | Lässt Elemente mit `data-tile` gleiten, wenn sich `token` ändert: bleibende wandern an ihren neuen Platz, neue wachsen ein, entfernte blenden aus. Der Container braucht `position: relative`. `motionMs()` liest die Dauer aus `--motion`. Ohne Web Animations oder bei `0s` bewegt sich nichts. Entferntes verschwindet 25 % schneller, als Neues erscheint. |
| `.visually-hidden` | Klasse für Text, der nur Screenreader erreicht (Live-Regionen, Beschriftung reiner Icons). |

`_tokens.scss` liefert die Bewegungs-Tokens `--motion` und `--motion-ease` (0.22s); eine App stellt sie mit `data-motion="soft"` langsamer oder mit `data-motion="off"` ab, die Systemeinstellung „Bewegung reduzieren“ gewinnt immer. Popover und feste modale Dialoge blenden beim Öffnen ein; die Lib beschleunigt nirgends (`--motion-ease-in` bleibt nur für Apps). Ohne Bewegung füllt ein `ProgressBar` ohne Wert die ganze Spur blass, bei „Bewegung reduzieren“ pulsieren er und der `Spinner`.

### Stepper, Mehrfachauswahl und Eingabe-Puffer

| Export | Einsatz und Vertrag |
|---|---|
| `Stepper` | Plus/Minus um einen Wert: `label`, `value`, `onChange`; `min`, `max`, `step`, `format`, `disabled` optional. Zählt beim Drücken, wiederholt nach 400 ms und wird schneller, Loslassen oder Wegrutschen stoppt. Der Wert ist ein Spinbutton (Pfeile, Bild auf/ab, Pos1, Ende). |
| `RulerDial` | Zahlenlineal unter fester Nadel: `label`, `value`, `onChange`; `min`, `max`, `step`, `major` (jeder n-te Strich lang und beschriftet), `format`, `disabled` optional. Wischen läuft mit Schwung aus und rastet ein, die Nadel neigt sich mit dem Tempo; Klick, seitliches Scrollen, Pfeile, Bild auf/ab, Pos1, Ende. Bei „Bewegung reduzieren“ ohne Nachlauf und Neigung. Auch nativ, dort per Screenreader hoch/runter. |
| `CompareSlider` | Vorher/Nachher-Regler: `label`, `before`, `after`, `value` (0–100, Anteil von `before`), `onChange`; `beforeLabel`, `afterLabel`, `disabled` optional. `after` bestimmt die Größe. Ziehen, Tippen, Pfeile, Bild auf/ab, Pos1, Ende; die Enden der Linie hinken nach und schwingen zurück, bei „Bewegung reduzieren“ nicht. Nativ in zwölf Streifen geschnitten, `before` wird dafür zwölfmal gerendert. |
| `MorphMenu` | Knopf, der sich zum Menü streckt: `label`, `items` (`id`, `label`, `icon?`, `disabled?`, `danger?`), `onSelect(id)`; `icon`, `disabled` optional. Wächst je nach Platz auch nach oben oder links. Escape, Tab und Klick außerhalb schließen. Ein Vorfahr mit `overflow: hidden` schneidet das Menü ab (nativ öffnet es in einem `Modal`). |
| `SelectionCheckbox` | Zeilen- oder Kopf-Checkbox mit `label`, `checked`, `indeterminate`, `onChange`. |
| `BulkBar` | Leiste mit Anzahl und Aktionen (`children`), erscheint ab `count > 0` und sagt die Anzahl an. |
| `selectionState(ids, selected)` | `checked`, `indeterminate` und `picked` für die Kopf-Checkbox. Sammelaktionen nehmen `picked`, so trifft nichts Unsichtbares. Dazu `toggleSelected` und `toggleAllSelected`. |
| `useInputBuffer(run, blocked, { windowMs })` | Merkt während `blocked` die letzte Eingabe und holt sie einmal nach (Standard: höchstens 500 ms alt). Nie für doppeltes Absenden oder Folgenschweres. |
| `useInputQueue(run, blocked, { max })` | Wie oben, aber jede Eingabe stellt sich an (Standard: höchstens 5) und läuft, sobald der Block endet. Liefert `push` und `queue` zum Anzeigen. |

### Ordner-Reiter, gleitende Markierung, Untermenü und Aufdecken

| Baustein | Einsatz und Vertrag |
|---|---|
| `<Tabs variant="folder">` | Der aktive Reiter fließt mit 1-px-Kante ins Panel und gleitet beim Wechsel mit; dem Inhalt darunter die Klasse `tabs-panel` geben. Nur waagerecht. |
| `<Tabs slide>` | Die Markierung gleitet mit Position und Breite zum aktiven Reiter, bei „Bewegung reduzieren“ springt sie. Nur waagerecht. |
| `<Tabs slide="elastic">` | Die Markierung streckt sich erst bis zum neuen Reiter und zieht sich dann zusammen, bei „Bewegung reduzieren“ springt sie. Auch mit `variant="folder"`. |
| `ContextSubmenu` | Eintrag mit zweitem Menü im `ContextMenu`: `label`, `children`, `disabled`. Öffnet ein Button das Menü, ihn als `anchorRef` mitgeben, dann schließt der zweite Klick. Öffnet per Zeiger, Klick, Touch und Pfeil rechts, bleibt offen, solange der Zeiger darauf zuläuft. |
| `.clip-reveal` / `@include clip-reveal($inset, $radius)` | Ein Bild in voller Breite öffnet sich beim Hineinscrollen per `clip-path`; der Text darunter springt nicht. Ohne Scroll-Animationen ist es einfach offen. |

### Halten, Wischen und Stapeln

| Export | Einsatz und Vertrag |
|---|---|
| `Button` `done` / `progress` | `done` erst nach echtem Erfolg setzen: Häkchen bei gleicher Breite, `doneLabel` wird angesagt. `progress` (0 bis 1) füllt den Button und schluckt Klicks; mit `onCancel` bricht der zweite Klick ab, und dort steht `cancelLabel`. |
| `HoldButton` | Für Folgenschweres: `onConfirm` erst nach `durationMs` (1200) Halten, Loslassen bricht ab. Ein kurzer Klick zeigt stattdessen einen eigenen Bestätigen-Button. |
| `SwipeRow` | Listenzeile, deren `actions` beim Wischen erscheinen und federnd einrasten, der Text bleibt stehen; dieselben Aktionen öffnet der Knopf „⋯“, Escape schließt. |
| `StackList` | Sortierbare Liste: `items`, `selected`, `onSelectedChange`, `onReorder`. Gewählte Zeilen ziehen als Stapel mit Zähler; ohne Ziehen per Alt+Pfeil am Griff oder über „Nach oben/unten“. |

### Flächen, Cover-Schein und Theme-Wechsel

| Baustein | Einsatz und Vertrag |
|---|---|
| `.glass` / `@include glass` | Milchglas nur für schwebende Navigation und Popover; deckend ohne `backdrop-filter`, bei reduzierter Transparenz oder mehr Kontrast. |
| `.texture-grain`, `.texture-dither`, `.texture-ascii`, `.gradient-wash` | Deko hinter dem Inhalt in der Markenfarbe `--tint`, zur Textseite hin ausgeblendet (Korn ausgenommen). Mixins gleichen Namens in `scss/mixins`. |
| `GlassSurface` | Glasscheibe mit `radius` und `depth`: überall Milchglas mit Glanzkante, in Chromium bricht der Rand zusätzlich wie eine Linse (Safari und Firefox können das nicht). |
| `CoverGlow` | Schein aus dem Cover selbst: `src` (Cover oder Video-Poster) und das Bild oder Video als Kind. Nur für Cover und Video. |
| `morphDialog(knopf, update)` | `update` öffnet oder schließt einen Dialog; er wächst aus dem Knopf und läuft beim Schließen zurück (View Transitions), sonst sofort. Im Fenster-Modus ohne Wirkung. |
| `ThemeToggle` | Das neue Theme breitet sich kreisförmig vom Schalter aus (View Transitions); sonst wechselt es sofort. |

## Redux und App-Handler

Redux Toolkit 2 und React Redux 9 sind Peer-Abhängigkeiten. Falls sie im Ziel-Frontend fehlen, `pnpm add @reduxjs/toolkit react-redux` ausführen. Einen vorhandenen App-Store um `[REACT_LIB_STATE_KEY]: reactLibReducer` ergänzen. Der vorhandene `Provider` versorgt dann App und Lib gemeinsam.

```tsx
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { REACT_LIB_STATE_KEY, reactLibReducer, Tabs, useActiveTab } from "@neyu703/react-lib";

const store = configureStore({ reducer: { [REACT_LIB_STATE_KEY]: reactLibReducer } });

function Settings() {
  const active = useActiveTab("settings", "general");

  return (
    <>
      <Tabs group="settings" label="Bereiche" defaultTab="general"
        tabs={[{ id: "general", label: "Allgemein" }, { id: "log", label: "Protokoll", badge: 3 }]} />
      <section aria-label={active === "general" ? "Allgemein" : "Protokoll"}>
        {active === "general" ? "Allgemeine Einstellungen" : "Drei Protokolleinträge"}
      </section>
    </>
  );
}

export default function App() {
  return <Provider store={store}><Settings /></Provider>;
}
```

### Welche Slices braucht ein Modul?

Der vollständige Reducer ist der Standard. Wer gezielt Slices einbindet, kombiniert sie mit `createReactLibReducers([...])` ebenfalls unter `REACT_LIB_STATE_KEY`. Für einen einzelnen Modaldialog etwa `createReactLibReducers([dialogsModule, portalThemeModule])`.

| Feature | Benötigte Module beim selektiven Store |
|---|---|
| `Tabs` und `useActiveTab` | `tabsModule` |
| `LoginGate` und `useAuth` | `authModule`. Thunk-Middleware aktiv lassen. |
| `Modal`, `ConfirmView`, `UpdateDialog`, `ChangelogDialog` | `dialogsModule` und `portalThemeModule` |
| `JobProgress` | `jobsModule`, `dialogsModule` und `portalThemeModule` |
| `ColorField` | `colorFieldModule` |
| `createAdminConsole` | `adminConsoleModule` |
| `DialogFrame` allein oder `JobSteps` | Reine Darstellung ohne Lib-Slice |

`ALL_REACT_LIB_MODULES` enthält die Module als `ReactLibModule`-Deskriptoren. `confirmModule` und `updaterModule` exportieren Komponenten und haben keinen eigenen Reducer. Ihr `Modal` benötigt die beiden Dialog-Slices.

`selectReactLib(store.getState())` liest den Lib-Zweig außerhalb der Rendering-Logik. Im React-Baum selektiert `useReactLibSelector` daraus einen Wert und reagiert auf Änderungen. `useReactLibDispatch` sendet Actions, `useReactLibThunk` kann zusätzlich Thunks starten. `useReactLibStore` gibt den Store für imperatives Lesen zurück. `ReactLibState` umfasst `TabsState`, `AuthState`, `DialogsState`, `PortalThemeState`, `JobsState` und `ColorFieldState`.

### App-Handler registrieren

`configureReactLib(handlers)` beim Start der App vor ihrem ersten Render aufrufen. Jeder Aufruf ersetzt die gesamte Konfiguration und ergänzt fehlende Handler aus den Defaults. Wer bereits vor der Anmeldung konfiguriert, gibt beim zweiten Aufruf auch den Anmelde-Client wieder mit. `reactLibHandlers()` liest die aktuelle Konfiguration. Mit `configureReactLib(handlers, { requires: ["openTab", …] })` meldet die Lib vergessene Handler der aktiven Module einmal mit Namen in der Konsole; an der Konfiguration ändert das nichts.

| Feld von `ReactLibHandlers` | Aufgabe |
|---|---|
| `authApi` | Optionaler Browser-Client für Sitzung, Anmeldung und Abmelden. Ohne Konfiguration gilt `/api/auth`. |
| `saveDialogBox(id, box)` | Speichert eine geänderte Position oder Größe für die stabile Dialog-ID. Beim Programmstart die gespeicherten Werte per `dialogBoxesLoaded` in den Store übernehmen. |
| `loadCustomColors()`, `saveCustomColors(colors)` | Laden und Speichern einer Liste von Hexfarben. Der Speicher-Handler gibt die tatsächlich gespeicherte Liste zurück. |
| `startUpdate()` | Startet die app-spezifische Installation und liefert `UpdateStatus` mit `state` und `message`. |
| `openTab(tab)` | Öffnet einen Bereich, den ein Link im Änderungsprotokoll anspricht. Die App ordnet die Kennung ihrer eigenen Navigation zu. |
| `saveTheme({ mode, palette })` | Speichert die Wahl aus `ThemeToggle` oder `PaletteSelect`. Die App lädt sie beim Start und ruft `paintPalette` vor dem ersten Render. |
| `autoCloseChanged(value)` | Merkt die Option für automatisches Schließen nach einem erfolgreichen Job. Die App lädt den Wert mit `jobAutoCloseSet` und schließt nach Erfolg gegebenenfalls mit `jobViewCleared`. |

## Module einbinden

### Tabs und Auswahl speichern

`Tabs` speichert die Auswahl getrennt je `group`. `useActiveTab(group, fallback)` liest sie, `tabSelected({ group, tab })` setzt sie aus der App. `TabItem` enthält `id`, `label` und optional `badge`. Gesperrte Tabs (`disabled`) sehen gesperrt aus. Pfeil links/rechts, Pos1 und Ende wechseln den Fokus und die Auswahl. `TabsProps` beschreibt die öffentliche Schnittstelle. Ist die gespeicherte oder gesteuerte ID ungültig (Tab ausgeblendet oder gesperrt), zeigt die Leiste den ersten freien Tab; `useEffectiveTab(group, tabs, defaultTab?)` und `effectiveTab(tabs, id)` liefern dieselbe ID für den Inhalt daneben, ohne den gespeicherten Wert zu ändern.

Für dauerhafte Auswahl den gespeicherten Wert als `defaultTab` und als Fallback an `useActiveTab` übergeben. Nach einer Auswahl kann ein Redux-Listener auf `tabSelected` reagieren und den Wert in den App-Einstellungen speichern. Den Listener auf die eigenen Gruppen und gültigen IDs begrenzen.

Mit `activeTab` und `onTabChange` kann die App eine bereits vorhandene Auswahl direkt anbinden. `orientation="vertical"` nutzt Pfeil hoch/runter. `icon`, `disabled` und `title` erlauben eine Seitenleiste mit Sperrhinweisen. Bei einer nicht mehr gültigen ID bietet die Leiste den ersten verfügbaren Tab an. Den dazugehörigen App-Inhalt und die gespeicherte Auswahl entscheidet die App.

### Anmeldung

`LoginGate` prüft die Sitzung und rendert seine Kinder bei deaktivierter Anmeldung oder bestehender Sitzung. `LoginGateProps` beschreibt die Eingaben, `AuthPhase` die Zustände des Gates im Store. Scheitert das Laden der Sitzung, bietet das Gate „Erneut versuchen“ an. `useAuth()` liefert `user` und `signOut()`. Beide laufen unter dem gemeinsamen Redux-Provider. Die konkrete Integration zeigt Schichtplan in `main.tsx` und `authClient.ts`.

```tsx
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { Button, LoginGate, REACT_LIB_STATE_KEY, configureReactLib, createAuthApi,
  reactLibReducer, useAuth } from "@neyu703/react-lib";

const store = configureStore({ reducer: { [REACT_LIB_STATE_KEY]: reactLibReducer } });
configureReactLib({ authApi: createAuthApi() });

function SignedInView() {
  const { user, signOut } = useAuth();
  return user ? <Button onClick={() => void signOut()}>Abmelden ({user.name})</Button> : <p>Willkommen</p>;
}

export default function App() {
  return (
    <Provider store={store}>
      <LoginGate title="Meine App" loading={<p>Anmeldung wird geprüft …</p>}>
        <SignedInView />
      </LoginGate>
    </Provider>
  );
}
```

Der Standardclient spricht `GET /api/auth/session`, `POST /api/auth/login` und `POST /api/auth/logout` an. `createAuthApi({ basePath, headers })` passt den Pfad und die zusätzlichen Header für die beiden POSTs an. Der Typ dafür heißt `AuthApiOptions`. Bei einem Starttoken den aktuellen Wert jeweils in `headers()` lesen. `AuthSession` enthält `authRequired` und `user`, `AuthUser` die Felder `id`, `name` und `username`. Ein eigener Client implementiert `AuthApi`. Im Python-Backend stellt `entra_auth.install_auth` den Vertrag bereit. Geschützte App-Endpunkte prüfen ihre Sitzung auf dem Server.

### Dialoge, Bestätigen und Fensterdarstellung

`Modal` steuert das native Dialogelement; `labelledBy` und `describedBy` nennen die IDs von Titel und Beschreibung. `DialogFrame` liefert Titel, scrollenden Inhalt und Aktionen. Mit `onSubmit` rendert der Rahmen ein Formular. Ohne `onSubmit` eignet er sich für reine Anzeigen und freie Button-Aktionen.

```tsx
import { useState } from "react";
import { Button, DialogFrame, Modal } from "@neyu703/react-lib";

export function ReportDialog() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Bericht ansehen</Button>
      <Modal id="report" windowTitle="Bericht" open={open} onClose={close} labelledBy="report-title">
        <DialogFrame title="Bericht" titleId="report-title" actions={<Button onClick={close}>Schließen</Button>}>
          <p>Der Bericht wurde erstellt.</p>
        </DialogFrame>
      </Modal>
    </>
  );
}
```

- Für eine einfache Rückfrage `ConfirmView` nur bei offener Rückfrage mounten. `ConfirmViewProps` umfasst `title`, `text`, `yesLabel`, optional `preview` und `done(answer)`. Bestätigen ergibt `true`, Abbrechen oder Schließen `false`. Die App führt die Aktion erst nach `true` aus.
- `portalThemeSet({ dialogMode, attributes, cssVariables })` übergibt das Aussehen und den Modus. `"float"` ist verschiebbar, `"window"` öffnet ein eigenes Browserfenster. Bei blockierten Popups weicht die Lib auf einen verschiebbaren Dialog aus. Andere Werte ergeben ein festes Modal. Für eigene Fenster kann `applyPortalTheme(root, theme)` die Werte direkt auf ein Wurzelelement anwenden.
- `Modal` hängt den Dialog direkt unter `body` des jeweiligen Fensters ein. Verschiebbare Dialoge liegen über der gemeinsamen Abdunklung und lassen die Seite bedienbar. Feste Dialoge sperren die Seite mit dem nativen Dialoghintergrund. `data-dim="off"` am Wurzelelement lässt die Abdunklung weg.
- `dialogLimitSet(2)` erlaubt zwei normale Dialoge. Beim weiteren Öffnen oder Senken des Limits schließen überschüssige Dialoge vom ältesten an. `exempt` hält einen Dialog fest und nimmt ihn vom Limit aus. `blockEscape` blockiert Escape, etwa während einer laufenden Aktion.
- Neue Dialoge öffnen sich in der Standardposition versetzt. Wenn derselbe Dialogtyp mehrfach gleichzeitig geöffnet werden kann, unterscheidet `instanceId` seine Aufrufe für Fenstername, DOM-ID und Limit. Position und Größe bleiben nach `id` gespeichert. `data-dialog-id` enthält dann die gemeinsame `id` für CSS-Selektoren.
- `dialogBoxesLoaded(boxes)` lädt bekannte Positionen. `DialogBoxes` ordnet jeder ID einen `DialogBox` zu. `x` und `y` sind Anteile am freien Platz von `0` bis `1`. `width` und `height` sind optionale CSS-Längen. `dialogBoxesReset()` leert den Lib-Zustand. Gespeicherte Daten löscht die App separat.
- `Modal` registriert seine Öffnungen mit `dialogOpened` und `dialogClosed`. Eigene Dialogimplementierungen können `dialogBoxSaved` für Redux oder `saveDialogBox(store, id, element)` für Redux und Host-Speicherung verwenden. Für eine bewusst angepasste Desktop-Oberfläche kann `blockNativeContextMenu(document)` beim Start das native Kontextmenü unterdrücken.

### Farbauswahl

`ColorField` erwartet einen Hexwert im Format `#RRGGBB` und `onChange`. `id`, `name` und `ariaLabel` sind optional. Ein Farbzug meldet den Wert beim Loslassen, Farbfläche und Farbton reagieren auch auf Pfeiltasten (Farbton mit Umschalt in Zehnerschritten) und melden jeden Schritt. Eigene Farben lädt die Lib beim Öffnen über `loadCustomColors`. Speichern läuft über `saveCustomColors`. `customColorsSet(list)` kann gespeicherte Farben auch direkt in den Lib-Store laden.

```tsx
import { useState } from "react";
import { ColorField, configureReactLib } from "@neyu703/react-lib";

const storageKey = "demo.custom-colors";
configureReactLib({
  loadCustomColors: async () => (JSON.parse(localStorage.getItem(storageKey) ?? "[]") as string[]),
  saveCustomColors: async (colors) => {
    localStorage.setItem(storageKey, JSON.stringify(colors));
    return colors;
  },
});

export function HighlightColor() {
  const [color, setColor] = useState("#0067c0");
  return <ColorField id="highlight" ariaLabel="Hervorhebungsfarbe" value={color} onChange={setColor} />;
}
```

Das Demo speichert lokal unter einem stabilen Browser-Origin. Für Desktop-Apps mit wechselndem Port die App-Einstellungen oder eine Serverdatei nutzen. Den Farbwert der eigentlichen Einstellung speichert die App über ihren eigenen Ablauf. `CustomColorsResponse` ist der exportierte Typ für die Farbliste.

### Paletten und Hell/Dunkel

`PALETTES` enthält 17 Farbpaletten (Standard `windows`), je 14 Farben für hell und dunkel in der Reihenfolge von `PALETTE_TOKENS` (`--bg-grouped`, `--bg-card`, `--label`, `--label-secondary`, `--separator`, `--tint`, `--on-tint`, `--tint-soft`, `--green`, `--green-soft`, `--orange`, `--orange-soft`, `--red`, `--red-soft`). Ein Eintrag mit `null` für einen Modus (z. B. `dracula`) gilt nur im anderen; im fehlenden Modus springt die erste Palette ein. Das Modul hat keinen eigenen Reducer, die App hält `palette` (ID) und `mode` (`"auto" | "light" | "dark"`) selbst.

- `paintPalette(id, mode, palettes?)` malt die Tokens und `color-scheme` auf `<html>` und speichert nichts. Beim Start vor `createRoot` aufrufen, damit nichts in falschen Farben aufblitzt. `useThemePaint(palette, mode)` malt neu, sobald sich Auswahl oder Systemmodus ändern.
- `ThemeToggle` (Sonne/Mond, „A“ bei auto, Klick wechselt auto, hell, dunkel) und `PaletteSelect` (Schaltfläche mit Liste, Vorschau beim Überfahren oder Fokussieren, Übernahme per Klick oder Enter, Schließen verwirft die Vorschau). `PaletteSelect` öffnet nach unten (`direction="down"`) oder oben (`"up"`); `names`, `buttonLabel`, `title`, `listLabel` und `onlyNote` übersetzen die Texte, `palettes` ersetzt die Liste.
- Beide Komponenten rufen nach der Änderung `onChange` und den Handler `saveTheme({ mode, palette })` (siehe App-Handler); die App speichert dort und setzt ihren Zustand in `onChange`.
- `effectiveMode(mode)`, `nextMode(mode)`, `findPalette(id)`, `paletteColors(palette, resolved)` und `useSystemDark()` stehen für eigene Oberflächen bereit. `useSystemDark()` ist `true`, solange das System dunkel bevorzugt, und rendert bei einem Wechsel neu.

### JSON-Client für lokale Programme

`createApiClient(options)` liefert `get`, `post`, `put` und `request(method, path, body?, watch?)`. Fehlgeschlagene Aufrufe werfen `ApiError` mit `status` (null ohne Antwort) und `superseded` (von der App abgebrochen). Der Fehlertext kommt aus `error` oder `detail` der Antwort, sonst aus `texts.status(status)`.

| Option | Wirkung |
|---|---|
| `tokenHeader`, `token` | Headername und Token (Text oder Funktion, die bei jedem Aufruf liest); ein leeres Token sendet keinen Header. |
| `baseUrl` | Präfix aller Pfade, auch als Funktion (z. B. `/api/instances/<name>`). |
| `onUnauthorized` | Wird bei jeder 401-Antwort vor dem Werfen aufgerufen. |
| `timeoutMs`, `slowAfterMs` | Zeitlimit und Verzögerung bis `watch.onSlow` (Standard 4000 ms). Beide gelten nur für Aufrufe mit `watch`. `watch.signal` bricht den Aufruf als `superseded` ab. |
| `activity` | `{ sink, label }`: meldet laufende Aufrufe mit Beschriftung an eine Statusleiste (`begin`/`end`). |
| `nonJson` | `"throw"` (Standard): unlesbare Antwort wird `ApiError`; `"tolerate"`: gilt als `{}`. |
| `texts` | `superseded`, `timeout(ms)`, `offline` (ohne Angabe wird der Netzwerkfehler unverändert geworfen), `status(n)`, `notJson`, z. B. auf Deutsch. |

`readLaunchToken({ source: "query" | "hash", param, storageKey })` liest das Token aus der Adresse (`?t=` oder `#token`), entfernt es aus der Adressleiste und merkt es mit `storageKey` in `sessionStorage`. `errorMessage(response, fallback)` ist der Fehlertext-Helfer, den auch `createAuthApi` nutzt.

### Jobfortschritt

`JobProgress` einmal unter dem Provider rendern. Er wird sichtbar, sobald die App eine `JobView` per `jobViewSet` übergibt. Die App pollt oder empfängt Fortschrittsereignisse und schreibt jeden Stand in den Store. Bei einem Abschluss `running: false` setzen. `jobViewCleared()` entfernt die Ansicht.

```tsx
import { JobProgress, jobViewSet, useReactLibDispatch } from "@neyu703/react-lib";

export function JobExample() {
  const dispatch = useReactLibDispatch();
  return (
    <>
      <button type="button" onClick={() => dispatch(jobViewSet({
        snapshot: {
          job: 1, next: 1, title: "Orte einlesen", running: false, ok: true,
          steps: [{ label: "Datei einlesen", status: "done", current: 12, total: 12,
            detail: "12 Orte erkannt", duration_ms: 1500 }],
          events: [{ level: "info", ms: 1500, text: "Datei eingelesen" }],
        },
        events: [{ level: "info", ms: 1500, text: "Datei eingelesen" }],
        running: false, elapsed: 1500,
      }))}>Beispiel anzeigen</button>
      <JobProgress />
    </>
  );
}
```

`JobSnapshot` steht für eine Serverantwort mit Job-ID und Cursor `next`. Bei inkrementellen Abfragen die neuen `events` pro Job sammeln und der `JobView` vollständig übergeben. `JobStep` beschreibt Schrittstatus, Zähler, Detail und Dauer. `JobEvent` verwendet Millisekunden relativ zum Start. `JobView.elapsed` ist ebenfalls in Millisekunden.

`<JobSteps steps={snapshot.steps} />` ist eine eigenständige Schrittliste für eine eigene Fortschrittsansicht. Der App-Code verwaltet Polling, Abbruch, Bestätigung und Datenhaltung. Sie passt beispielsweise zu einer App, die die Transaktionsentscheidung neben dem Fortschritt zeigt.

### Update und Änderungsprotokoll

- `UpdateDialog` nur rendern, wenn die App eine Aktualisierung anbieten will. `info` ist ein `UpdateInfo` mit `state` und Beschreibung `info`. `onClose(silence)` liefert zurück, ob die App den Hinweis bis zum nächsten Start ausblenden soll. „Jetzt aktualisieren“ ruft `startUpdate` aus den App-Handlern auf. Eine Antwort mit `state: "failed"` zeigt `message` an (als `role="alert"`) und erlaubt einen weiteren Versuch.
- `ChangelogDialog` erhält `data: ChangelogData` mit `entries` und `hidden`. Ein `ChangelogEntry` hat `group`, `date`, `title` und `text`. Die App liefert Einträge gruppiert in Anzeigereihenfolge und speichert den Wert aus `onClose(hidden)`. Im Text wird `{settings|Einstellungen öffnen}` zu einem Link, der `openTab("settings")` aufruft.
- Hat die App eigene Sperrzustände oder Installationsschritte, kann sie den eigenen Ablauf mit `Modal`, `DialogFrame` und `Button` abbilden.

```tsx
import { ChangelogDialog, UpdateDialog, type ChangelogData, type UpdateInfo } from "@neyu703/react-lib";

export function ReleaseNotices({
  update, changelog, closeUpdate, closeChangelog,
}: {
  update: UpdateInfo | null;
  changelog: ChangelogData | null;
  closeUpdate: (silence: boolean) => void;
  closeChangelog: (hidden: boolean) => void;
}) {
  if (update) return <UpdateDialog info={update} onClose={closeUpdate} />;
  if (changelog) return <ChangelogDialog data={changelog} onClose={closeChangelog} />;
  return null;
}
```

Die App lädt beide Antworten, registriert `startUpdate` und `openTab` in ihrer gemeinsamen Host-Konfiguration und setzt die jeweilige Antwort beim Schließen auf `null`.

### Admin-Konsole eines Servers

`adminConsoleModule` legt den Slice `adminConsole` an (ein Panel je Server oder Instanz, Schlüssel frei wählbar). `createAdminConsole(options)` liefert die Thunks (`loadPanel`, `loadStatus`, `loadLog`, `sendMessage`, `requestUpdate`, `updateServer`, `signedIn`) und die Komponenten `AdminConsole` und `AdminLog`. Die App fragt selbst ab (z. B. `useInterval` mit `loadPanel(panel)`).

| Option | Wirkung |
|---|---|
| `api` | `AdminApi` der App: `status(panel)`, `log(panel, after)`, `message(panel, account, content)` (liefert die erreichten Konten), `requestUpdate(panel, account)`, `updateServer(panel)`. Die Basis-URL je Instanz und die Form der REST-Pfade bleiben in der App, meist über `createApiClient`. Ziel „alle“ ist `ADMIN_ALL` (`""`). |
| `locale`, `texts` | `"en"` (Standard) oder `"de"` aus `ADMIN_TEXTS`; `texts` ersetzt einzelne Einträge (z. B. Produktnamen). |
| `maxLogEntries` | Gehaltene Zeilen je Panel, Standard 2000. |
| `senderStorageKey` | `localStorage`-Schlüssel des Absendernamens. |
| `needsLogin` | Erkennt am Fehlertext „nicht angemeldet“; das Panel setzt dann `needsLogin` (die App zeigt „Anmelden“, danach `signedIn()`). |

- `<AdminConsole panel composer actionsHeading? >` zeigt Statusleiste, Sitzungstabelle (Auswahl per Zeile oder Tastatur, Build-Stand als Wort, Idle-Spalte nur, wenn der Server `idleSince` meldet) und Aktionen (Nachricht, Update anfordern, Server aktualisieren, je mit Rückfrage). `children` folgen unter den Aktionen, sobald der Status bekannt ist. `composer` zeichnet den Editor, z. B. `(props) => <MessageComposer {...props} locale="en" />` aus `./messages`.
- `<AdminLog panel canClear? />` zeigt das Log mit Filter, Stufe und Pause, folgt dem Ende, ohne die Seite zu scrollen; neuere Zeilen einer Idle-Gruppe (`group`, `count`) ersetzen die angezeigte. Filter und Pause stehen im Panel (`useAdminPanel(panel)`), eine App kann die Abfrage bei Pause anhalten.

### Rückmeldungen (Banner, Toast)

`feedbackModule` legt den Slice `feedback` an (Banner und Toasts mit fortlaufender `id`). `showBanner({ kind, text, autoHideMs? })` und `showToast(...)` fügen eine Meldung hinzu, `dismissBanner(id)` und `dismissToast(id)` entfernen sie. `kind` ist `info`, `ok`, `warning` oder `error`; `error` und `warning` werden per `role="alert"` angesagt, die übrigen per `role="status"`.

- `<BannerStack />` zeigt die Banner im Seitenfluss, `<ToastStack />` schwebt unten rechts; neue Toasts blenden ein.
- Ein Toast, der sich selbst schließt, hat keinen Schließen-Knopf, sondern unten eine Linie, die mit der Restzeit abläuft (bei reduzierter Bewegung entfällt sie). Bleibende Toasts und Banner behalten den Knopf und haben keine Linie.
- Toasts liegen auch über offenen Dialogen und bleiben dort bedienbar: `<ToastStack />` hängt sie als Popover in den obersten modalen Dialog, sonst in `body`. Eigene Regeln auf `.notice-toasts` greifen weiter; der Stapel steht aber nicht mehr dort im DOM, wo `<ToastStack />` steht, Selektoren über Eltern-Elemente treffen ihn also nicht.
- `<Notice tone action? onDismiss? />` zeigt eine einzelne Meldung ohne Store, etwa für eigene Fehlerzeilen. `action` ergänzt einen Knopf, `onDismiss` einen Schließen-Knopf.
- Ohne `autoHideMs` bleibt eine Meldung, bis sie geschlossen wird. Mit `autoHideMs` entfernt sie die Stack-Komponente nach dem Ablauf und bricht den Timer ab, wenn die Meldung vorher verschwindet. `autoHideMs: "auto"` rechnet die Zeit aus der Textlänge (60 ms je Zeichen, 4 bis 10 s).
- Zeigt die Maus auf den Stapel oder liegt der Fokus darin, pausieren die Timer und laufen danach mit der Restzeit weiter.
- Toasts vom Typ `error` und `warning` bleiben immer stehen, auch mit `autoHideMs`. Wird ein offener Toast (gleicher Typ und Text) erneut gezeigt, steigt nur sein Zähler (×2) und die Zeit beginnt neu. `ToastStack` zeigt höchstens drei; ältere warten und erscheinen, sobald Platz ist.

### Laufende Aufgaben und Verbindungsprüfung

`activityModule` legt den Slice `activity` an (Aufgaben mit `label`, `since`, `slow`). `createActivitySink(dispatch, { slowAfterMs?, hideBelowMs? })` liefert `track(label, promise | fn)`: die Aufgabe steht in der Anzeige, solange die Anfrage läuft, und verschwindet im `finally`, auch bei Fehlern. Nach `slowAfterMs` (Standard 4000) ist sie „langsam“; mit `hideBelowMs` erscheinen nur Aufgaben, die länger laufen. `<ActivityIndicator />` nennt die neueste Aufgabe mit Sekunden und „(+N weitere)“.

`useServerLifeline({ url?, ping, failures, closeDelayMs?, intervalMs?, onLost?, onBack? })` prüft, ob das Programm noch da ist. Mit `url` läuft die Prüfung bei jedem Fehler des Event-Streams, ohne `url` alle `intervalMs` (Standard 2000). Nach `failures` Fehlschlägen in Folge ruft es `onLost`. Nur mit `closeDelayMs` schließt es danach das Fenster; ohne Angabe entscheidet die App selbst. Eine erfolgreiche Prüfung ruft `onBack` und bricht das Schließen ab. Die Handler werden zur Aufrufzeit gelesen, ein Inline-Handler startet die Prüfung nicht neu.

`reportWindowClosed(url)` schickt per `navigator.sendBeacon` ein Signal an das Programm, das auch beim Entladen der Seite ankommt.

## Stile

Eine Sass-App lädt Tokens und Reset zuerst, dann Komponentenstile und zuletzt die eigenen Regeln.

```scss
@use "@neyu703/react-lib/scss/base";
@use "@neyu703/react-lib/scss/styles";
@use "@neyu703/react-lib/scss/mixins" as lib;

.summary {
  @include lib.card;
}
```

| Einstieg | Wann er passt |
|---|---|
| `@neyu703/react-lib/scss/base` / `@neyu703/react-lib/base.css` | Tokens, Reset und `.container`. `base.css` ist die gebaute Variante für Projekte ohne Sass. |
| `@neyu703/react-lib/scss/styles` / `@neyu703/react-lib/styles.css` | Alle Komponentenstile. In Projekten ohne Sass CSS-Imports am Browser-Einstieg verwenden. |
| `@neyu703/react-lib/scss/styles-core` / `@neyu703/react-lib/styles-core.css` | Alle Komponentenstile ohne die Effekte aus `src/fx`, weniger als halb so groß. Nur für Apps, die keinen `fx`-Baustein nutzen. |
| `@neyu703/react-lib/scss/pick` | Nur die Stile der genannten Exporte, in der Reihenfolge von `styles-core`: `@use "@neyu703/react-lib/scss/pick" with ($components: ("Button", "Select"));`. Alles nennen, was die App aus der Lib rendert (auch `createAdminConsole` & Co.), und Bausteine, deren Klassen sie selbst verwendet (`icon-button` → `"IconButton"`). Ein unbekannter Name bricht den Build ab. Ohne die `fx`-Effekte. |
| `@neyu703/react-lib/testing/pick` | Testhilfe zu `pick`: `expect(unstyledUses({ sources: "src", style: "src/style.scss" })).toEqual([])` wird rot, sobald etwas Gerendertes nicht in der Liste steht. |
| `@neyu703/react-lib/scss/auth-gate` | Nur die Styles für die Anmeldemaske bei Sass-Nutzung. |
| `@neyu703/react-lib/scss/mixins` | Sass-Helfer für Typografie (`title-large`, `title`, `headline`, `body`, `subhead`, `footnote`), Eingabeziele (`tap-target`), Flächen und Layouts (`chevron` und `chevron-closed` für den Auf-/Zuklapp-Pfeil eines Titels (im `::before`), `card`, `card-section`, `tile`, `two-column-grid`, `grouped-list`, `filled-button`) sowie `ellipsis` und `flex-row($gap)`. Benötigen die Basis-Tokens. |
| `@neyu703/react-lib/search-field.css` | Gebautes CSS für eine eigenständige Suche. |
| `@neyu703/react-lib/package.json` | Versions- und Paketmetadaten zur Diagnose. |

Eine statische Seite ohne Bundler kann `node_modules/@neyu703/react-lib/dist/base.css` in ihre lokalen Assets kopieren und per `<link rel="stylesheet">` einbinden. Ein festes Kopierskript hält die Datei beim nächsten Versionswechsel auf dem aktuellen Stand.

### Theme und Fenstergröße

Bei eigener Palette die Lib-Variablen auf die App-Farben abbilden. Ein Baustein, der grün, orange oder rot darstellen soll, braucht neben den allgemeinen Tokens auch `--green`, `--orange` und `--red`.

```scss
:root {
  --tint: var(--app-accent);
  --on-tint: var(--app-on-accent);
  --label: var(--app-text);
  --label-secondary: var(--app-text-muted);
  --bg-card: var(--app-surface);
  --separator: var(--app-border);
  --fill: var(--app-fill);
  --fill-hover: var(--app-hover);
  --green: var(--app-success);
  --orange: var(--app-warning);
  --red: var(--app-error);
}
```

`--radius-*`, `--tap-target`, `--safe-*`, `--gutter`, `--content-width` und `--text-*` steuern Radien, Klickflächen, Bildschirmränder, Seitenbreiten und Typografie. Die Basis berücksichtigt `prefers-color-scheme`. Bei Maus oder Trackpad sinkt `--tap-target` von 44 px auf 36 px. Auf Touch haben auch die kleinen Bedienelemente 44 px Ziel, teils nur als unsichtbare Trefferfläche. Im hellen Modus sind `--tint`, `--green`, `--orange`, `--red` und `--label-secondary` so dunkel, dass sie als Schrift auf Karten und grauem Grund mindestens 4,5:1 erreichen.

| Fensterklasse | Breite | `--gutter` | `--content-width` |
|---|---:|---:|---:|
| compact | unter 600 px | 16 px | 100 % |
| medium | 600–839 px | 24 px | 640 px |
| expanded | 840–1199 px | 32 px | 760 px |
| large | ab 1200 px | 32 px | 880 px |

Für `Segmented` gibt es eigene Overrides wie `--segmented-track`, `--segmented-thumb`, `--segmented-muted`, `--segmented-selected` und `--segmented-focus`. `--segmented-border`, `--segmented-thumb-border`, `--segmented-shadow`, `--segmented-padding` und `--segmented-font-size` ändern seine Form und Abstände.

## Mehrsprachigkeit (i18n)

Der Subpath `./i18n` liefert das app-unabhängige Gerüst für react-i18next; Texte und Sprachen bringt die App mit. `i18next` (ab 27.2.16) und `react-i18next` (ab 18.0.4) sind optionale Peer-Abhängigkeiten, nur Apps mit i18n installieren sie.

```tsx
import { createI18n, LanguageSwitcher } from "@neyu703/react-lib/i18n";

export const i18nController = createI18n<"en" | "de">({
  resources: { en: { translation: en }, de: { translation: de } },
  defaultLanguage: "en",
  supportedLanguages: ["en", "de"],
  storageKey: "my-app.language",
  onLanguageChange: () => { document.title = i18nController.i18n.t("meta.title"); },
});
await i18nController.init(); // vor dem ersten Render

<LanguageSwitcher controller={i18nController} label={t("language.label")} names={{ en: "English", de: "Deutsch" }} />
```

- `createI18n(options)` legt eine eigene i18next-Instanz an (flache Schlüssel mit Punkten, Kataloge inline, `escapeValue: false`). Die Sprache kommt aus localStorage, sonst aus der ersten unterstützten Browsersprache (`de-AT` → `de`), sonst `defaultLanguage`. Sie wird in `<html lang>` gespiegelt; `onLanguageChange` läuft nach `init` und bei jedem Wechsel. Blockiert der Browser localStorage, wird die Wahl nur nicht gemerkt. Rückgabe: `i18n`, `languages`, `isLanguage`, `detectLanguage`, `init`, `setLanguage`.
- `<LanguageSwitcher controller label names id? />` zeigt die Sprachkürzel als `Segmented`; `label` ist der barrierefreie Gruppenname, `names` der Tooltip je Sprache (jeweils in der eigenen Sprache). Die Stile stecken in `styles.css` (`.language-switcher`).

## Hilfsfunktionen, Hooks und Store

Alle Funktionen sind ohne App-Texte: Bezeichnungen kommen als Props oder Parameter, deutsche Standardwerte nur dort, wo die Lib sie schon hat.

- `MONTH_NAMES`, `WEEKDAY_NAMES` (Sonntag zuerst, wie `getDay()`), `WEEKDAY_SHORT` (Mo…So) sowie `formatDate("2026-11-05")` → `05.11.2026`, `formatShort` → `05.11.`, `nextMonday`, `weeksBetween`, `firstOfMonth(iso, deltaMonths)` und `firstOfQuarter(iso, deltaQuarters)` für Datumsrechnung.
- `formatDuration(ms)` → `850 ms` oder `1.5 s` (Punkt, wie die Jobansicht). `durationText(seconds, units?)` → `2 d 3 h 4 min 5 s`; `units` ist `{ day, hour, minute, second }`, Standard `GERMAN_DURATION_UNITS`.
- `copyText(text)` nutzt die Clipboard-API und fällt auf eine markierte Textarea zurück (HTTP). `<CopyButton text label? copiedLabel? failedLabel? feedbackMs? />` zeigt kurz „Kopiert“, nach einem Fehlschlag `failedLabel` (Standard „Kopieren“/„Kopiert“/„Nicht kopiert“); der Button schrumpft dabei nicht.
- `useInterval(callback, ms | null)`, `useNow(ms | null)` (aktuelle Zeit, aktualisiert sich), `useStickToEnd(ref, deps, threshold = 80)` (folgt dem Ende eines Scrollbereichs, solange der Nutzer unten ist).
- `useStoredState(key, fallback)` → `[wert, setWert]`: wie `useState`, aber JSON in `localStorage` (liest einmal, schreibt bei jeder Änderung; blockierter Speicher bricht nichts ab, der Wert hält dann bis zum Neuladen). `readStored(key, fallback)` und `writeStored(key, value)` für Stellen außerhalb von Komponenten. Nur JSON-fähige Werte. Rohe Zeichenketten (`"1"`) aus älteren App-Speichern lesen sie als Fallback.
- `useFocusScope(ref, initial?)`: setzt den Fokus beim Einblenden in ein Popup (auf `initial()`, sonst das Popup) und gibt ihn beim Ausblenden an das vorherige Element zurück, außer der Nutzer hat ihn inzwischen woanders hingesetzt.
- `useShortcut("Mod+S", handler, { preventDefault? })`: Tasten wie `Ctrl`, `Alt`, `Shift`, `Meta`, `Mod` (Strg oder Cmd). `matchesShortcut(combo, event)` für eigene Listener.
- `<Spinner label? small? />` und `<ProgressBar value? label />` (ohne `value`: unbestimmt). Bewegung folgt `--motion`.
- `createAppStore(reducers, { preloadedState? })` legt den Store mit der Lib unter `REACT_LIB_STATE_KEY` an. `createAppHooks<AppStore<typeof reducers>>()` liefert `useAppDispatch` und `useAppSelector` mit den Typen der App. Typen: `AppStore<R>`, `AppDispatch<R>`, `AppRootState<R>`.
- `tsconfig.base.json` (Export `@neyu703/react-lib/tsconfig.base.json`): die neun Compiler-Optionen, die alle fünf App-tsconfigs gleich haben. Die App ergänzt `noUncheckedIndexedAccess` selbst, wo sie es will, und `extends` darauf.

## Animierte Hintergründe

`<ShaderBackground scene="aurora" />` aus `@neyu703/react-lib/backgrounds` füllt den Elternbereich mit einem eigenen WebGL2-Shader, ohne weitere Abhängigkeit. Szenen: `horizon`, `aurora`, `starfield`, `contour`, `silk`, `shards`, `fibres`, `rain`, `tunnel`, `lava`, `circuit`, `crystal`, `deepsea`, `galaxy`, `ripples`, `mesh`, `veil`, `blinds`, `plasma`, `dots`, `grid`, `tiles`, `beams`, `pillar`, `lightning`, `radar`, `prism`, `particles`, `orb`, `bubbles`, `terminal`, `dither`, `crt`, `hyperspeed`, `swirl`, `heat`, `metal`, `ferro`, `ink`, `waves`, `patterns`, `spiral`, `needles`, `threads` (`SCENES` liefert `id`, `label`, `colors`, `variants`). Viele Szenen haben mehrere Looks, z. B. `<ShaderBackground scene="grid" variant="scan" />`. `sceneOfDay(new Date())` wechselt täglich durch.

Props: `colors` (Grund, Akzent, zweiter Akzent als `#rrggbb`), `speed` (1), `fps` (30), `renderScale` (0.75, höchstens 2 Mio. Pixel), `paused`, `intensity` (0 bis 1, wie stark sich die Szene vom Grund abhebt), `variant`, `image` (Bild, das `grid` verzerrt; gleiche Herkunft oder CORS), `interactive` (Maus, an), `className`, `onError`. Er nimmt keine Klicks an, ruht bei verstecktem Tab und außerhalb des Bildschirms und steht bei `prefers-reduced-motion` still. Ein heller Grund (erste Farbe) zeichnet die Szene als Tinte auf Papier. Ohne WebGL2 steht dort ein ruhiger Verlauf aus den Farben, ein verlorener Kontext wird neu aufgebaut.

```tsx
<div style={{ position: "fixed", inset: 0, zIndex: -1 }}>
  <ShaderBackground scene={sceneOfDay(new Date()).id} />
</div>
```

## Tests

App-Tests prüfen die App-Aktion und den sichtbaren Effekt. Testumgebung und Runner kommen aus der App. Die Hilfen unter `@neyu703/react-lib/testing` benötigen `@testing-library/react` und eine DOM-Umgebung wie jsdom.

```tsx
// @vitest-environment jsdom
import { fireEvent, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { Tabs } from "@neyu703/react-lib";
import { installDomStubs, libState, renderWithLibStore, resetReactLib } from "@neyu703/react-lib/testing";

installDomStubs();
afterEach(resetReactLib);

it("wechselt mit der Tastatur zum Protokoll", () => {
  const { store } = renderWithLibStore(
    <Tabs group="settings" label="Bereiche"
      tabs={[{ id: "general", label: "Allgemein" }, { id: "log", label: "Protokoll" }]} />,
  );

  fireEvent.keyDown(screen.getByRole("tab", { name: "Allgemein" }), { key: "ArrowRight" });
  expect(libState(store).tabs.active.settings).toBe("log");
});
```

- `createTestStore(preloaded?, extraReducers?)` erstellt einen Store mit der Lib und bei Bedarf App-Reducern. Wenn bereits ein App-Teststore aufgebaut wird, diesen gemeinsam mit der Lib unter dem App-Provider verwenden. `TestStore` und `TestRootState` sind die Typen des Testhelfers.
- `renderWithLibStore(ui, store?)` rendert unter einem Provider und gibt `store` zurück. `libState(store)` liest den Lib-Zustand für Assertions.
- `installDomStubs()` ergänzt Dialogmethoden, Pointer-Capture, `scrollIntoView` und `matchMedia`, nur wenn sie fehlen (mehrfacher Aufruf ist unschädlich).
- `FakeEventSource` ersetzt `EventSource` (`vi.stubGlobal("EventSource", FakeEventSource)`). `instances` listet alle Verbindungen, `emit(type, data)` schickt JSON-Daten, `open()`, `fail()`, `close()` steuern den Zustand, `FakeEventSource.reset()` leert die Liste.
- `renderWithStore(ui, store)` und `renderHookWithStore(hook, store, { initialProps? })` rendern unter einem Provider für einen beliebigen App-Store.
- `@neyu703/react-lib/testing/setup` als `setupFiles`-Eintrag: installiert die DOM-Stubs und räumt nach jedem Test auf (`cleanup`, `resetReactLib`). App-spezifische Resets gehören in die App.
- `fakeAuthApi(overrides?)` simuliert standardmäßig eine deaktivierte Anmeldung. Für einen Anmeldetest etwa `loadSession` mit `{ authRequired: true, user: null }` und `signIn` mit einem Testnutzer überschreiben und mit `configureReactLib({ authApi })` registrieren.
- `resetReactLib()` setzt nach dem Test die globalen Host-Handler zurück.

## Fehlerdiagnose

| Symptom | Prüfen |
|---|---|
| Export fehlt oder TypeScript kennt eine Prop nicht | Installierten Tag und die Typdeklaration unter `dist` prüfen. |
| Redux-Kontext fehlt oder ein Slice ist `undefined` | Provider, `REACT_LIB_STATE_KEY` und die benötigten Reducer aus der Tabelle prüfen. Ein Modaldialog liest sowohl `dialogs` als auch `portalTheme`. |
| `window is not defined` | Import aus dem Paketeinstieg in die Browser-Grenze verschieben. |
| Komponenten sind ungestylt oder verwenden falsche Farben | Lib-Stile vor den App-Stilen laden. Tokens am gemeinsamen Vorfahren prüfen. Bei Dialogen im eigenen Fenster `portalThemeSet` und die übernommenen Variablen kontrollieren. |
| Buttons tun nichts oder gespeicherte Werte fehlen | App-Handler vor dem Render registrieren. Bei einem zweiten `configureReactLib`-Aufruf die erste Konfiguration wieder mitgeben. |
| Tab springt nach Neustart zurück | Gespeicherten Wert vor dem Render laden und als Fallback übergeben. Prüfen, dass die App ihre Auswahl tatsächlich speichert. |
| Job-Dialog zeigt ein altes oder wiederholtes Protokoll | Job-ID und Cursor je Job führen. Bei neuem Auftrag die Ereignisliste neu beginnen und die `JobView` bis zum Abschluss aktualisieren. |
| Test meldet fehlendes `showModal` oder übernimmt Handler aus einem anderen Test | `installDomStubs()` im Testsetup und `resetReactLib()` nach jedem Test verwenden. |

## Entwickeln und versionieren

Repo: [Neyu703/react-lib](https://github.com/Neyu703/react-lib), Standard-Branch `develop`.

```powershell
git clone https://github.com/Neyu703/react-lib.git
cd react-lib
.\setup.ps1   # pnpm install --frozen-lockfile (Node.js und pnpm aus Tools\Setup-Python)
pnpm typecheck
pnpm build
pnpm test
pnpm pack
```

Der Build erzeugt JavaScript, Deklarationen und CSS in `dist`. Die Lib verlangt 100 % für Statements, Branches, Functions und Lines. Vor einem neuen Tag die Paketversion, `dist` und den Inhalt des gepackten Archivs prüfen. Apps referenzieren den veröffentlichten Git-Tag mit aktualisiertem Lockfile.

Ein Release ist: Version in `package.json`, `pnpm build`, `pnpm test`, Commit inklusive `dist`, Tag `vX.Y.Z`, Push von Branch und Tag.

Bei einer öffentlichen API-Änderung das passende Beispiel und die Tabelle in dieser README im selben Diff mitpflegen. Beispiele gegen den dokumentierten Tag prüfen. Änderungen an Zuständigkeiten und Datenflüssen gehören in die [Architekturdoku](docs/architecture.md).
