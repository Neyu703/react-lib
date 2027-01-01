# React-Lib

Gemeinsame Bausteine für React und React Native und Basis-Styles (`@neyu703/react-lib`), `dist` wird mitcommittet.

Drei Bereiche: `src/shared` (beides: Props und Logik), `src/native` (nur React Native), übriges `src` (nur React, Bausteine in `src/web/<thema>`). Ergibt ein Baustein auf dem Handy Sinn, bekommt er beide Darstellungen mit denselben Props aus `src/shared/contracts.ts`. `shared` importiert nie aus den anderen beiden.

## Was die Lib kann

Der **Katalog** am Anfang der [README](README.md#katalog-erst-hier-nachsehen-dann-selbst-bauen) listet alle Komponenten, Hooks, Helfer, Module, Stile und Testhilfen mit Link zum Vertrag. In jedem React-Frontend dort nachsehen, bevor etwas selbst gebaut wird. Pflicht in der Lib: **jeder neue oder entfernte Export steht im selben Commit im Katalog** (und in `src/index.ts`).

Einbindung: Apps ziehen einen Git-Tag `github:Neyu703/react-lib#vX.Y.Z` oder während der Entwicklung einen lokalen `file:`-Pfad (nach `pnpm build` dort `pnpm install --offline`). Neue Exporte erreichen sie erst nach Version in `package.json`, Tag, Push und angehobenem Pin. Vor einem Release `pnpm test` (100 % Coverage) und `pnpm build` (dist) ausführen.

## Commits

Jeder Commit endet mit einem `Tags:`-Trailer (`Tags: <typ>, <bereich>, …`, siehe smart-commit). Erlaubte Bereiche, nach Gruppen:

- **Komponenten:** `eingabe` (Select, DateField, TimeField, WeekField, SearchField, NumberField, FileDrop, Wheel, Segmented, Switch), `knoepfe` (Button, IconButton, DeleteButton), `overlays` (Float, ContextMenu, CalendarPopover, InfoTip), `layout` (Sidebar, Collapsible, Skeleton, WizardSteps, StatusPill, EmptyState, StatTile, Sparkline), `richtext` (RichText), `nachrichten` (messages/, Giphy, Composer)
- **React Native:** `native` (src/native, src/shared)
- **Module & Zustand:** `module` (modules/: auth, confirm, dialogs, jobs, tabs, updater, portalTheme, theme, adminConsole, activity, colorField, feedback), `core` (createReducers, hooks, host, http), `i18n` (i18n/: createI18n, LanguageSwitcher), `bewegung` (useFlip, useOptimistic), `effekte` (EffectImage, effects/)
- **Styles:** `tokens` (_tokens, _reset, base, Mixins), `styles` (Komponenten-SCSS)
- **Sonstiges:** `release` (Version, dist, Tag), `tests`, `docs`

Commit-Tags: eingabe, knoepfe, overlays, layout, native, richtext, nachrichten, module, core, i18n, bewegung, effekte, tokens, styles, release, tests, docs

Typen (erster Wert) und Format: `~/.claude/skills/smart-commit/MESSAGE-FORMAT.md`.
