# Architektur: modulare Apps mit React-Lib

## Ziel

Jedes Python-Programm hat dieselbe Struktur: **React + Redux Toolkit + TypeScript** im `frontend/` und eine **Python-REST-API (FastAPI)**. Wiederverwendbare Teile werden als **Module** gebaut, die man einbaut, und dann läuft es. Regeln für alles:

- Zustand liegt in **react-redux**. Kein Prop-Drilling, **kein React-Context**. Eingabefelder (`DateField`, `TimeField`, `SearchField` …) behalten `value`/`onChange`, das ist der Standardvertrag eines Feldes und kein Drilling.
- Stile sind **immer SCSS**, nie handgeschriebenes CSS (gebautes CSS aus `dist/` ist erlaubt, wenn eine Seite keinen Sass-Build hat).
- Die Lib ist **zu 100 % getestet** (Statements, Branches, Functions, Lines). Apps testen Lib-Komponenten nicht noch einmal und mocken keine Lib-Interna; sie nutzen `@neyu703/react-lib/testing`.
- Python: `mypy --strict` und `pyright strict` sauber, FastAPI als einzige REST-Basis.

## Aufbau der Lib

```
src/
  shared/               für React und React Native: Props, Standardtexte, Paletten; ohne DOM und ohne React Native
  native/               Darstellung für React Native, Einstiege . (Bedingung react-native), ./native und ./native/*
  web/<thema>/          Komponenten, Hooks und Helfer ohne eigenen Store-Zustand: inputs, buttons, overlays, layout, display, hooks
  core/                 REACT_LIB_STATE_KEY, reactLibReducer, createReactLibReducers, createAppStore, configureReactLib, http/
  modules/<name>/       activity, adminConsole, auth, colorField, confirm, dialogs, feedback, jobs, portalTheme, tabs, theme, updater
    index.ts            exportiert <name>Module = { reducerKey?, reducer?, components }, Komponenten, Typen
    types.ts            REST-Verträge (das Python-Gegenstück spiegelt sie 1:1)
    slice.ts            Redux-Slice (falls das Modul Zustand hat)
  fx/                   Effekte nach Gruppen (text, animation, components, micro), siehe docs/effects.md
  backgrounds/          ShaderBackground und Szenen, eigener Einstieg ./backgrounds
  messages/, i18n/      eigene Einstiege ./messages und ./i18n
  testing/              createTestStore, renderWithLibStore, libState, fakeAuthApi, installDomStubs, resetReactLib
scss/                   Einstiege (base, styles, auth-gate, messages, search-field-page) und geteilte Partials (_tokens, _reset, _mixins …);
                        Komponentenstile je Thema wie in src/web, dazu modules/, fx/ und messages/
demo/                   gallery/ (Übersicht aller Exporte), effects/ (Effekt-Blöcke, in die Galerie eingebunden)
dist/                   gebautes JS/d.ts/CSS, gehört zu jedem Release-Commit (Git-Tag wird direkt installiert)
```

Plattformen: `shared` importiert nie aus `native` oder dem Web-Teil, die beiden kennen einander nicht (`moduleBoundaries.test.ts`). `tsconfig.json` baut Web und `shared`, `tsconfig.native.json` baut `native` und prüft `shared` ohne DOM-Typen. Das native Aussehen liegt in einem kleinen Speicher außerhalb von React (`configureNativeUi`), wie `configureReactLib`, nicht in einem Context.

Modulgrenzen: Module importieren sich nicht gegenseitig außer über `index.ts` (Test `moduleBoundaries.test.ts` prüft das). `core` kennt Module nur über deren `index.ts` (nur Typen).

## Eine App anbinden (Checkliste)

Installation, SCSS, Store, Handler, Anmeldung und Tests stehen mit Beispielen in der [Anwendungsübersicht der README](../README.md#einstieg-für-menschen-und-agenten). Dabei gilt:

- Ein Store für die ganze App, auch für das Anmelde-Gate.
- `configureReactLib` ersetzt bei jedem Aufruf alle Handler. Muss das Anmelde-Gate vorher laufen, wird `authApi` im frühen und im späteren Aufruf mitgegeben.
- Alles, was die API anspricht, lädt erst hinter dem Gate.

## Python-Gegenstücke

Gleicher Modulname auf beiden Seiten, Router mit `install_*(app)`. Ziel-Zuordnung:

| Modul (Lib) | Python-Paket | Stand |
|---|---|---|
| `auth` | `entra_auth` (`install_auth`, `/api/auth/*`) | die Lib liefert das Frontend |
| `jobs` | `job_progress` (`install_jobs`, `GET /api/job?since=`) | fertig |
| `updater` | `auto_updater` (`install_update`, `/api/update`, `/api/update/start`) | fertig |
| `dialogs`, `portalTheme`, `colorField`, `confirm` | nur Frontend (die App speichert Dialogpositionen/Farben über `configureReactLib`-Handler) | fertig |

REST-Basis ist **FastAPI überall**.

## Release

- Ablauf: [Entwickeln und versionieren](../README.md#entwickeln-und-versionieren).
- Vor dem Merge in den Hauptbranch einer App diese im Browser oder WebView2 prüfen und den Pin auf das Release umstellen.
