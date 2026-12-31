# Animation

Stand pro Zeile: abgedeckt, teilweise oder offen. Ein Baustein deckt selten auf Anhieb jeden Effekt seiner Zeile ab.

## Exporte

Reveal, Marquee, Magnet, ClickSpark, BorderBeam

## Zuordnung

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
