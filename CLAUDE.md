# React-Lib

Gemeinsame React-Komponenten und Basis-Styles (`@neyu703/react-lib`), `dist` wird mitcommittet.

## Was die Lib kann

Der **Katalog** am Anfang der [README](README.md#katalog-erst-hier-nachsehen-dann-selbst-bauen) listet alle Komponenten, Hooks, Helfer, Module, Stile und Testhilfen mit Link zum Vertrag. In jedem React-Frontend (Dienstplan, Ignition, StoreRename, Override, mdb-repair, StrongCSVVisualizer, coords-checklist) dort nachsehen, bevor etwas selbst gebaut wird. Pflicht in der Lib: **jeder neue oder entfernte Export steht im selben Commit im Katalog** (und in `src/index.ts`).

Einbindung: Der Dienstplan nutzt `file:../../../Misc/React-Lib` (nach `pnpm build` dort `pnpm install --offline`), alle anderen Apps einen Git-Tag `github:Neyu703/react-lib#vX.Y.Z`. Neue Exporte erreichen sie erst nach Version in `package.json`, Tag, Push und angehobenem Pin. Vor einem Release `pnpm test` (100 % Coverage) und `pnpm build` (dist) ausführen.

## Commits

Jeder Commit endet mit einem `Tags:`-Trailer (`Tags: <typ>, <bereich>, …`, siehe smart-commit). Erlaubte Bereiche, nach Gruppen:

- **Komponenten:** `eingabe` (Select, DateField, TimeField, WeekField, SearchField, Wheel, Segmented, Switch), `knoepfe` (Button, IconButton, DeleteButton), `overlays` (Float, ContextMenu, CalendarPopover, InfoTip), `layout` (Sidebar, Collapsible, Skeleton, WizardSteps, StatusPill), `richtext` (RichText), `nachrichten` (messages/, Giphy, Composer)
- **Module & Zustand:** `module` (modules/: auth, confirm, dialogs, jobs, tabs, updater, portalTheme, theme, adminConsole), `core` (createReducers, hooks, host, http), `i18n` (i18n/: createI18n, LanguageSwitcher), `bewegung` (useFlip, useOptimistic), `effekte` (EffectImage, effects/)
- **Styles:** `tokens` (_tokens, _reset, base, Mixins), `styles` (Komponenten-SCSS)
- **Sonstiges:** `release` (Version, dist, Tag), `tests`, `docs`

Commit-Tags: eingabe, knoepfe, overlays, layout, richtext, nachrichten, module, core, i18n, bewegung, effekte, tokens, styles, release, tests, docs

Typen (erster Wert) und Format: `~/.claude/skills/smart-commit/MESSAGE-FORMAT.md`.
