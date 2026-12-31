# Komponenten

Stand pro Zeile: abgedeckt, teilweise oder offen. Alles selbst geschrieben, nichts übernommen.

## Exporte

`SpotlightCard`, `CardGrid`, `DecayCard`, `SpecularButton`, `Dock`, `CardStack`, `CardFan`, `ScrollStack`, `Folder`, `Carousel`, `SphereGallery`, `DriftWall`, `FlyingPosters`, `Masonry`, `GlidingNav`, `RevealMenu`, `FlowingMenu`, `OptionArc`, `ElasticSlider`, `ArcSlider`, `AnimatedList`, `ModelViewer` (+ `parseObj`, `parseGltf`), `Lanyard`, `GlassLens`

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
| `ModelViewer` | ModelViewer | abgedeckt: OBJ und glTF 2.0 (GLB oder eingebettete Daten) mit Farben und Texturen, auf 2D-Canvas für kleine Modelle. Ohne Skins, Animationen, externe Dateien und Kompression |
| `Lanyard` (`back`) | Lanyard | abgedeckt: die Karte verdreht sich beim Schwingen in 3D und lässt sich umdrehen |
