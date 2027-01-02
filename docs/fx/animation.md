# Animation

Alle 39 Effekte der Gruppe haben eine eigene Version. Alles selbst geschrieben, nichts übernommen (auch nicht aus den MIT-Quellen der Ideenliste).

## Exporte

Reveal, ScrollExpand, PixelSwap, Marquee, Magnet, CursorReticle, ClickSpark, BorderBeam, NeonMark, Glare, CursorTrail, ImageTrail, EdgeBlur, Grain, DitherVeil, BlurShape, Distortion, CubeField, Orbit, StickerPeel, ConfirmWave

`ConfirmWave` (`done`, `children`, `after`, `color`): Beim Bestätigen läuft eine Farbwelle vom Knopf aus, verbiegt die Fläche und lässt den nächsten Zustand zurück. Der Fokus wandert mit. Reduzierte Bewegung wechselt sofort; wo der Browser keinen SVG-Filter auf HTML anwendet, fehlt nur das Verbiegen.

## Zuordnung

| Effekt | Baustein |
|---|---|
| AnimatedContent, FadeContent, HalftoneReveal | `Reveal` (`from="halftone"`, `"wipe"`, …) |
| PixelTransition, PixelSwap | `PixelSwap` |
| ScrollExpand | `ScrollExpand` |
| LogoLoop | `Marquee` (`vertical`, `reverse`) |
| Magnet | `Magnet` |
| TargetCursor, Crosshair | `CursorReticle` (`variant="lock"` / `"crosshair"`) |
| ClickSpark | `ClickSpark` |
| StarBorder, ElectricBorder | `BorderBeam` (`beam`, `electric`, `neon`) |
| ElectricLogo, NeonLogo | `NeonMark` |
| GlareHover | `Glare` |
| BlobCursor, GhostCursor, GlowCursor, SwarmCursor, Ribbons, PixelTrail, MetaBalls, CursorGrid | `CursorTrail` (`variant`) |
| SplashCursor | `CursorTrail variant="splash"`: Tintenspritzer aus Partikeln, keine Flüssigkeitssimulation |
| ImageTrail | `ImageTrail` |
| GradualBlur | `EdgeBlur` |
| Noise | `Grain` |
| DitherVeil | `DitherVeil` |
| ShapeBlur | `BlurShape` |
| RippleDistortion, ElasticMesh, MetallicPaint, LaserFlow, Strands, CrystalizedBall | `Distortion` (`variant`) |
| Cubes | `CubeField` |
| OrbitImages | `Orbit` |
| StickerPeel | `StickerPeel` |

## Gut zu wissen

- Zeiger-Effekte liegen über dem Inhalt und fangen keine Klicks ab. Bei reduzierter Bewegung zeichnen sie nichts.
- `Distortion` braucht WebGL2. Ohne steht das Bild unverändert da. Bilder von fremden Servern brauchen CORS.
- `EdgeBlur` und `Grain` gehören in eine Box mit `position: relative`.
- Ungeprüft: Safari und echtes Handy.
