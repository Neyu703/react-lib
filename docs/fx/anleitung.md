# Einen Effekt-Baustein anlegen

Jede Gruppe (`text`, `animation`, `components`, `micro`, `backgrounds`) hat ihre eigenen Dateien. Wer an einer Gruppe arbeitet, ändert nur diese:

| Was | Datei |
|---|---|
| Komponente, eine Datei je Baustein | `src/fx/<gruppe>/<Name>.tsx` |
| Export | `src/fx/<gruppe>/index.ts` |
| Stil | `scss/fx/_<gruppe>.scss` (wird die Datei zu groß: `scss/fx/_<gruppe>-<teil>.scss` und dort per `@use` laden) |
| Demo | `demo/effects/groups/<gruppe>.tsx` |
| Test | `src/__tests__/fx-<gruppe>*.test.tsx`, Helfer in `fxHelpers.ts` |
| Doku | `docs/fx/<gruppe>.md` (Exporte und Stand, ersetzt die Zeile im README-Katalog) |

`dist/` ist mit eingecheckt. Bei Konflikten darin: Quellen mergen, `pnpm build`, `git add dist`.

## Regeln

- Kein Code, Text oder Asset aus React Bits. Aus MIT-/Apache-Quellen geht es, dann `THIRD_PARTY_NOTICES.md` und ein Hinweis in der Datei.
- Motion-Tokens aus `scss/fx/_tokens.scss` nutzen (`--fx-fast/mid/slow`, `--fx-ease`, `--fx-spring`, `--fx-accent`), keine eigenen Zeiten und Kurven erfinden. Präfix aller Klassen: `fx-`.
- Animiert wird `transform` (bzw. `translate`/`scale`/`rotate`) und `opacity`. Unterbrechbar, nichts springt, nichts verschiebt Nachbarn.
- Reduzierte Bewegung (`reducedMotion()` und die Media Query) zeigt den fertigen Zustand. Text bleibt für Screenreader lesbar (`.fx-sr` + `aria-hidden`).
- Hover, Fokus, gedrückt, deaktiviert, laden gestalten. Alles auch per Tastatur und Touch.
- Hell und dunkel: nur Tokens (`--label`, `--bg-card`, `--fill`, `--separator`, `--tint`).
- Canvas-Effekte über `useCanvas` (kümmert sich um DPR, Größe, Zeiger, Pause außerhalb des Bildschirms).

## Prüfen

```sh
node demo/effects/build.mjs effekte.html
node demo/effects/frames.cjs effekte.html Text sheet.png dark 390   # Bildreihe ansehen, hell und dunkel, Handy und Desktop
pnpm vitest run src/__tests__/fx-<gruppe>.test.tsx --coverage --coverage.include='src/fx/<gruppe>/**'
pnpm build
```

`frames.cjs` braucht ein global installiertes Playwright. Bildreihe wirklich ansehen: Abgeschnittene Unterlängen, Umbrüche und unsichtbare Zustände sieht kein Test.
