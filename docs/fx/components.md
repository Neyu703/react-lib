# Komponenten

Stand pro Zeile: abgedeckt, teilweise oder offen. Alles selbst geschrieben, nichts übernommen.

## Exporte

`SpotlightCard`, `CardGrid`, `DecayCard`, `SpecularButton`, `Dock`, `CardStack`, `CardFan`, `ScrollStack`, `Folder`, `Carousel`, `SphereGallery`, `DriftWall`, `Masonry`, `GlidingNav`, `RevealMenu`, `FlowingMenu`, `OptionArc`, `ElasticSlider`, `ArcSlider`, `AnimatedList`, `ModelViewer` (+ `parseObj`), `Lanyard`, `GlassLens`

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
| `Carousel variant="morph"` | MorphSlider | teilweise: Übergang per Kreisausschnitt und Unschärfe, keine Pixelverformung |
| `SphereGallery` (dome, spiral) | DomeGallery, InfiniteMenu | abgedeckt |
| `SphereGallery layout="spiral"` | InfiniteSpiral | teilweise: die Wendel ist endlich |
| `DriftWall` | DriftWall | abgedeckt |
| `DriftWall tilted` | FlyingPosters | teilweise: gekippt, aber ohne Scroll-Biegung |
| `Masonry` | Masonry | abgedeckt |
| `GlidingNav` (pill, goo, line) | PillNav, GooeyNav, LineSidebar | abgedeckt |
| `RevealMenu` (stagger, bubble, cards), `FlowingMenu`, `OptionArc` | StaggeredMenu, BubbleMenu, CardNav, FlowingMenu, OptionWheel | abgedeckt |
| `ElasticSlider` (elastic, liquid), `ArcSlider`, `AnimatedList` | ElasticSlider, LiquidDrag, CurvedInput, AnimatedList | abgedeckt |
| `WizardSteps`, `Stepper` (gab es schon) | Stepper | abgedeckt |
| `GlassSurface` (gab es schon), `GlassLens` | GlassSurface, FluidGlass | abgedeckt |
| `ModelViewer` | ModelViewer | teilweise: OBJ, flach schattiert, keine Texturen und kein glTF |
| `Lanyard` | Lanyard | teilweise: Pendel in 2D, keine 3D-Karte |
