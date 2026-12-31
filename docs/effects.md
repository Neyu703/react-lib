# Effekte: was es bei uns gibt und was noch kommt

Inventar aller 242 Effekte aus [React Bits](https://reactbits.dev) als Ideenliste. React Bits erlaubt keine Ports: Es wird **nie** Code, Text oder ein Asset von dort übernommen. Jeder Baustein ist selbst geschrieben oder stammt aus einer frei lizenzierten Quelle (dann steht sie in `THIRD_PARTY_NOTICES.md` und in der Datei).

## Quellen (LICENSE-Datei im Repo gelesen am 31.12.2026)

| Repo | Lizenz |
|---|---|
| magicuidesign/magicui | MIT |
| ibelick/motion-primitives | MIT |
| danielpetho/fancy | MIT |
| kokonut-labs/kokonutui | MIT |
| paper-design/shaders | Apache-2.0 |
| codse/animata | MIT |
| nolly-studio/cult-ui | MIT |
| karthikmudunuri/eldoraui | MIT |
| shadcn-ui/ui | MIT |
| DavidHDev/vue-bits | MIT + Commons Clause, **nicht nehmen** |

## Zuordnung

### Text

| Baustein | deckt ab | Quelle |
|---|---|---|
| TextReveal: Text erscheint zeichen-, wort- oder zeilenweise | SplitText, BlurText, FoldText, ScrollReveal, ScrollFloat, EchoText | selbst; Ideen: Motion Primitives text-effect (MIT) |
| CountUp: Zahlen zählen hoch und rollen | CountUp, Counter | selbst |
| TypeText: Tippen und Wortwechsel | TextType, RotatingText, TextLoop | selbst |
| ScrambleText: Entschlüsseln und Klapptafel | DecryptedText, ScrambledText, Shuffle, SplitFlapText | selbst |
| ShimmerText: Glanz, Verlauf, Neon | ShinyText, GradientText, NeonText | selbst |
| GlitchText: Glitch und Unschärfe | GlitchText, FuzzyText | selbst |
| PathText: Text auf Kreis und Kurve | CircularText, CurvedLoop | Fancy text-along-path (MIT) |
| PointerText: Text reagiert auf den Zeiger | VariableProximity, TextPressure, TextCursor, TrueFocus | Fancy variable-font-cursor-proximity (MIT) |
| ScrollText: Text reagiert aufs Scrollen | ScrollVelocity, MaskedHeading | selbst |
| CanvasText: Text als Partikel, ASCII, Verzerrung, 3D | ASCIIText, ParticleText, WarpText, DepthText, StrokeText, FallingText, TechText | selbst (Canvas/WebGL2) |

### Animation

| Baustein | deckt ab | Quelle |
|---|---|---|
| Reveal: Inhalte blenden beim Sichtbarwerden ein | AnimatedContent, FadeContent, PixelTransition, PixelSwap, ScrollExpand, HalftoneReveal | selbst |
| Marquee: Endlos laufende Reihe | LogoLoop | Magic UI marquee (MIT) |
| Magnet: Element zieht zum Zeiger | Magnet, TargetCursor, Crosshair | Motion Primitives magnetic (MIT) |
| ClickSpark: Funken beim Klick | ClickSpark | selbst |
| BorderBeam: Licht läuft am Rand | StarBorder, ElectricBorder, GlareHover, ElectricLogo, NeonLogo | Magic UI border-beam (MIT) |
| CursorTrail: Zeiger-Spuren und -Begleiter | BlobCursor, GhostCursor, GlowCursor, SwarmCursor, SplashCursor, Ribbons, PixelTrail, ImageTrail, MetaBalls | Fancy image-trail/pixel-trail, Magic UI smooth-cursor (MIT) |
| Veil: Schleier über Inhalten | GradualBlur, Noise, DitherVeil, ShapeBlur | Magic UI progressive-blur (MIT); Korn gibt es schon (texture-grain) |
| Distortion: Verzerrung und Lichteffekte in WebGL | RippleDistortion, ElasticMesh, MetallicPaint, LaserFlow, Strands, CrystalizedBall | paper-design/shaders (Apache-2.0) oder selbst |
| Playground: Würfel, Raster, Orbit, Sticker | Cubes, CursorGrid, OrbitImages, StickerPeel | Magic UI orbiting-circles (MIT), Rest selbst |

### Komponenten

| Baustein | deckt ab | Quelle |
|---|---|---|
| SpotlightCard: Karte mit Licht und Neigung | SpotlightCard, TiltedCard, DecayCard, BorderGlow, MagicBento, PixelCard, ReflectiveCard, HoloCard, ProfileCard, ChromaGrid, SpecularButton | Magic UI magic-card, Motion Primitives tilt/spotlight (MIT) |
| Dock: Leiste mit Vergrößerung | Dock, GlassIcons | Magic UI dock (MIT) |
| CardStack: Kartenstapel | Stack, CardSwap, ScrollStack, BounceCards, Folder | Fancy stacking-cards (MIT) |
| Carousel: Galerien und Slider | Carousel, CircularCarousel, CircularGallery, DepthCarousel, FlexCarousel, DomeGallery, DriftWall, FlyingPosters, MorphSlider, InfiniteSpiral, AccordionGallery, Masonry | Motion Primitives carousel/infinite-slider (MIT), Rest selbst |
| Menus: Menüs und Navigation | PillNav, GooeyNav, CardNav, BubbleMenu, StaggeredMenu, FlowingMenu, InfiniteMenu, LineSidebar, OptionWheel | selbst; Sidebar, Tabs und Wheel gibt es schon |
| SliderInput: Federnde Regler und Eingaben | ElasticSlider, CurvedInput, LiquidDrag, Stepper, AnimatedList | selbst; WizardSteps und StackList gibt es schon |
| Objects3D: 3D-Objekte | ModelViewer, Lanyard, FluidGlass, GlassSurface | selbst; GlassSurface gibt es schon |

### Micro

| Baustein | deckt ab | Quelle |
|---|---|---|
| ActionButtons: Knöpfe mit Rückmeldung | HoldButton, FuseButton, FlyingButton, SlingButton, SlideCommit, FoldSend, BellToggle, PulseHeart, FlipCard | Kokonut slide-to-confirm/tear-button (MIT); HoldButton gibt es schon |
| Pickers: Schalter, Auswahl, Regler | SquishSwitch, JellyRadio, SpringCheck, RubberSegment, GlideSelect, WakeSlider, TimeWheel, TrimRange, ScrubField, CodeSlots, PeekRating, KeyReveal | selbst; Switch, Segmented, Wheel gibt es schon |
| Gauges: Status, Lader, Anzeigen | LatticeLoader, StatusMark, CometDial, SloshGauge, SignalOrb, ContextMeter, ActivityRibbon, ThoughtLine | Kokonut liquid-gauge/ai-context-meter (MIT), Rest selbst |
| Dismiss: Listen, Wegwischen, Hinweise | SwipeRow, SwipeToast, Shredder, PaperCrumple, TearTicket, DodgeField, PinCluster, SourceStack, FolderFloat, ChapterRail, WarmTooltip, FocusLens, BranchedMenu | selbst; SwipeRow, InfoTip, ContextSubmenu gibt es schon |
| Assistant: Chat- und Agent-Bausteine | AgentGate, AgentRelay, CallChip, GhostComplete, MentionDeck, PromptBar, RefineFrame, RewriteDiff, VoicePill | Kokonut ai-* (MIT), Rest selbst |

### Hintergründe

| Baustein | deckt ab | Quelle |
|---|---|---|
| bg-gradients: Verläufe und Nebel | Aurora, SoftAurora, ColorBends, Grainient, GradientWaves, GradientBlinds, Iridescence, Silk, Plasma, DarkVeil | vorhandene Szenen aurora/silk/lava; paper-design/shaders mesh-gradient (Apache-2.0) |
| bg-grids: Raster und Punkte | DotField, DotGrid, ShapeGrid, RippleGrid, GridDistortion, GridMotion, GridScan, AcidSquares, MicroSlats, HoloMosaic | Magic UI dot-pattern/flickering-grid/retro-grid (MIT) |
| bg-light: Licht und Strahlen | Beams, LightRays, SideRays, LightPillar, Lightfall, Lightning, LightTunnel, Radar, Scanner, PrismaticBurst, Prism | Magic UI light-rays (MIT), Szene tunnel |
| bg-space: Partikel und Weltraum | Particles, ParticleRays, Antigravity, Galaxy, PixelSnow, Ballpit, MagicRings, Orb, EvilEye | Magic UI particles/meteors (MIT), Szenen starfield/galaxy |
| bg-retro: Retro und Glitch | CRTWarp, FaultyTerminal, LetterGlitch, NeonGlyphs, GradientASCII, Dither, PixelBlast, Balatro, Hyperspeed, Heatwave | paper-design/shaders dithering (Apache-2.0), Szenen horizon/circuit |
| bg-fluid: Flüssigkeit und Metall | LiquidChrome, LiquidEther, MoltenMetal, Ferrofluid, FluxLines, AeroShards, GhostFibers | paper-design/shaders liquid-metal (Apache-2.0), Szenen shards/fibres/deepsea |
| bg-lines: Linien und Wellen | Waves, PlasmaWave, PatternWaves, ShapeWaves, SlicedWaves, FloatingLines, LineSpiral, LineWaves, MagnetLines, Threads, WebThreads, Topography | Magic UI animated-grid/ripple (MIT), Szenen contour/ripples |
## Stand

Welle 1 (`src/fx`): TextReveal, CountUp, TypeText, ScrambleText, ShimmerText, Reveal, Marquee, Magnet, ClickSpark, BorderBeam, SpotlightCard, Dock. Alles selbst geschrieben, nichts übernommen. Ein Baustein deckt noch nicht jeden Effekt seiner Zeile ab; was fehlt, steht im jeweiligen Issue.

Micro, Knöpfe (#83, abgedeckt): HoldButton (HoldButton), UndoButton (FuseButton), SendButton (FlyingButton = `plane`, SlingButton = `sling`, FoldSend = `fold`), SlideConfirm (SlideCommit), ToggleBurst (BellToggle, PulseHeart), FlipCard (FlipCard).

Zum Durchklicken: `node demo/effects/build.mjs effekte.html`.
