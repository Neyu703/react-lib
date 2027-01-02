# Komponenten

Stand pro Zeile: abgedeckt, teilweise oder offen. Alles selbst geschrieben, nichts übernommen.

## Exporte

`SpotlightCard`, `CardGrid`, `DecayCard`, `SpecularButton`, `Dock`, `CardStack`, `CardFan`, `ScrollStack`, `Folder`, `Carousel`, `SphereGallery`, `DriftWall`, `FlyingPosters`, `Masonry`, `GlidingNav`, `RevealMenu`, `FlowingMenu`, `OptionArc`, `ElasticSlider`, `ArcSlider`, `AnimatedList`, `ModelViewer` (+ `parseObj`, `parseGltf`, `loadGltf`), `Lanyard`, `GlassLens`, `GooeyMelt`

## Zuordnung

| Baustein | deckt ab | Stand |
|---|---|---|
| `SpotlightCard` (`effect`: spotlight, border, holo, glare, pixel; `tilt`) | SpotlightCard, TiltedCard, BorderGlow, PixelCard, ReflectiveCard, HoloCard, ProfileCard | abgedeckt; die Profilkarte ist eine holo-Karte mit eigenem Inhalt (Demo) |
| `CardGrid` (`monochrome`) | MagicBento, ChromaGrid | abgedeckt |
| `DecayCard` | DecayCard | abgedeckt |
| `SpecularButton` | SpecularButton | abgedeckt |
| `Dock` (`variant="glass"`) | Dock, GlassIcons | abgedeckt |
| `CardStack` (pile, swap), `CardFan`, `ScrollStack`, `Folder` | Stack, CardSwap, BounceCards, ScrollStack, Folder | abgedeckt; das Zurücktreten der ScrollStack-Karten braucht `animation-timeline` |
| `Carousel` (slide, depth, ring, arc, morph, accordion) | Carousel, DepthCarousel, CircularCarousel, CircularGallery, FlexCarousel, AccordionGallery | abgedeckt |
| `Carousel variant="morph"` | MorphSlider | abgedeckt: eine SVG-Verschiebungskarte verbiegt die Pixel beim Wechsel und beim Ziehen |
| `SphereGallery` (dome, spiral) | DomeGallery, InfiniteMenu | abgedeckt |
| `SphereGallery layout="spiral"` | InfiniteSpiral | abgedeckt: endlos, was oben geht, kommt unten wieder |
| `DriftWall` | DriftWall | abgedeckt |
| `FlyingPosters` | FlyingPosters | abgedeckt: die Blätter biegen sich beim Scrollen |
| `Masonry` | Masonry | abgedeckt |
| `GlidingNav` (pill, goo, line) | PillNav, GooeyNav, LineSidebar | abgedeckt |
| `RevealMenu` (stagger, bubble, cards), `FlowingMenu`, `OptionArc` | StaggeredMenu, BubbleMenu, CardNav, FlowingMenu, OptionWheel | abgedeckt |
| `ElasticSlider` (elastic, liquid), `ArcSlider`, `AnimatedList` | ElasticSlider, LiquidDrag, CurvedInput, AnimatedList | abgedeckt |
| `WizardSteps`, `Stepper` (gab es schon) | Stepper | abgedeckt |
| `GlassSurface` (gab es schon), `GlassLens` | GlassSurface, FluidGlass | abgedeckt |
| `ModelViewer` | ModelViewer | abgedeckt: OBJ und glTF 2.0 (GLB oder eingebettete Daten) mit Farben, Texturen, Skins, Morph-Targets und Animationen, auf 2D-Canvas für kleine Modelle. meshopt- und Draco-Kompression mit einem Decoder der App (`decoders`). Ohne externe Dateien und KTX2-Texturen |
| `Lanyard` (`back`) | Lanyard | abgedeckt: die Karte verdreht sich beim Schwingen in 3D und lässt sich umdrehen |

## GooeyMelt

Zwei Bildkacheln, die beim Zusammenziehen ineinanderfließen. Antippen oder Enter verschmilzt, Escape trennt; `merged`/`onMergedChange` steuern von außen. Die Bilder brauchen bei fremder Herkunft CORS, ohne WebGL2 überlappen die Kacheln nur.

## ModelViewer: Animationen und Kompression

Hat eine glTF-Datei Animationen, zeigt der Viewer Abspielen/Pause und bei mehreren eine Auswahl; `animation="Walk"` wählt die erste. Bei reduzierter Bewegung läuft nichts von selbst. `model={undefined}` zeigt den Ladezustand, solange die App die Datei holt.

Für komprimierte Dateien gibt die App die Decoder mit. Geladen werden sie erst, wenn eine Datei sie braucht, die Lib selbst hängt von keinem der beiden Pakete ab:

```tsx
<ModelViewer
  label="Fuchs"
  model={bytes}
  decoders={{
    meshopt: () => import("meshoptimizer/decoder").then((module) => module.MeshoptDecoder),
    // wasmUrl: die draco_decoder_gltf.wasm aus draco3dgltf, vom Bundler als Asset eingebunden
    draco: async () => {
      const { default: draco3d } = await import("draco3dgltf");
      return draco3d.createDecoderModule({ wasmBinary: await (await fetch(wasmUrl)).arrayBuffer() });
    },
  }}
/>
```

Bundler müssen dabei die Node-Module `fs` und `path` aus `draco3dgltf` als extern behandeln. Nicht gelesen werden externe Dateien (`.gltf` mit `.bin`) und KTX2-Texturen; der Viewer sagt das dann.

