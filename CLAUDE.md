# React-Lib

Gemeinsame React-Komponenten und Basis-Styles (`@neyu703/react-lib`), `dist` wird mitcommittet.

## Commits

Jeder Commit endet mit einem `Tags:`-Trailer (`Tags: <typ>, <bereich>, …`, siehe smart-commit). Erlaubte Bereiche, nach Gruppen:

- **Komponenten:** `eingabe` (Select, DateField, TimeField, WeekField, SearchField, Wheel, Segmented, Switch), `knoepfe` (Button, IconButton, DeleteButton), `overlays` (Float, ContextMenu, CalendarPopover, InfoTip), `layout` (Sidebar, Collapsible, Skeleton, WizardSteps, StatusPill), `richtext` (RichText), `nachrichten` (messages/, Giphy, Composer)
- **Module & Zustand:** `module` (modules/: auth, confirm, dialogs, jobs, tabs, updater, portalTheme, theme, adminConsole), `core` (createReducers, hooks, host, http), `i18n` (i18n/: createI18n, LanguageSwitcher), `bewegung` (useFlip, useOptimistic)
- **Styles:** `tokens` (_tokens, _reset, base, Mixins), `styles` (Komponenten-SCSS)
- **Sonstiges:** `release` (Version, dist, Tag), `tests`, `docs`

Commit-Tags: eingabe, knoepfe, overlays, layout, richtext, nachrichten, module, core, i18n, bewegung, tokens, styles, release, tests, docs

Typen (erster Wert) und Format: `~/.claude/skills/smart-commit/MESSAGE-FORMAT.md`.
