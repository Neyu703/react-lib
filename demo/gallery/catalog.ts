// Every export of the lib outside src/fx, grouped for the gallery. src/__tests__/gallery.test.ts fails when one is
// missing here; the effects of src/fx are picked up from their own indexes.
export type Module = "" | "/native" | "/native/palettes" | "/messages" | "/backgrounds" | "/i18n" | "/testing";

export type Entry = { id: string; note: string; names: string[]; module: Module };

export type Category = { title: string; entries: Entry[] };

const entry = (id: string, note: string, names: string, module: Module = ""): Entry => ({
  id,
  note,
  names: names.split(" "),
  module,
});

export const CATALOG: Category[] = [
  {
    title: "Knöpfe und Aktionen",
    entries: [
      entry("Button", "Textknopf mit Varianten, Größen, Laden und Fortschritt.", "Button"),
      entry("IconButton", "Knopf mit Symbol; label ist Name und Tooltip.", "IconButton"),
      entry("Icons", "Die Symbole einzeln für eigene Darstellung.", "CheckIcon CloseIcon EditIcon ExitIcon GridIcon PanelIcon PlusIcon RefreshIcon ServerIcon SlidersIcon SwapIcon TerminalIcon TrashIcon WrenchIcon"),
      entry("Chip", "Etwas Gewähltes, ein Druck nimmt es weg.", "Chip"),
      entry("ActionBar", "Gleich breite Aktionen, Symbol über Text.", "ActionBar"),
      entry("ExternalLink", "Öffnet eine Seite außerhalb der App.", "ExternalLink"),
      entry("MorphMenu", "Knopf, der sich zum Menü streckt.", "MorphMenu"),
      entry("DeleteButton", "Löscht erst beim zweiten Klick.", "DeleteButton"),
      entry("HoldButton", "Gedrückt halten zum Bestätigen.", "HoldButton"),
      entry("CopyButton", "Kopiert Text in die Zwischenablage.", "CopyButton copyText"),
      entry("ContextMenu", "Rechtsklick-Menü mit Trennern und Untermenüs.", "ContextMenu ContextMenuSeparator ContextSubmenu blockNativeContextMenu"),
    ],
  },
  {
    title: "Eingaben und Auswahl",
    entries: [
      entry("SearchField", "Suchfeld mit Lupe und Löschen.", "SearchField"),
      entry("Float", "Beschriftung im Feld, die nach oben rutscht.", "Float"),
      entry("Select", "Natives Select im Look der Lib.", "Select"),
      entry("PreviewSelect", "Auswahl mit Vorschau beim Überfahren.", "PreviewSelect"),
      entry("Segmented", "Gleich breite Optionen mit gleitendem Daumen.", "Segmented"),
      entry("Switch", "Schalter mit Text.", "Switch"),
      entry("Stepper", "Plus und Minus um eine Zahl.", "Stepper"),
      entry("RulerDial", "Zahlenlineal zum Wischen, läuft mit Schwung aus.", "RulerDial"),
      entry("CompareSlider", "Vorher und nachher, die Linie schwingt beim Ziehen nach.", "CompareSlider"),
      entry("NumberField", "Zahl tippen, mit Einheit und Grenzen.", "NumberField parseNumber"),
      entry("FileDrop", "Dateien wählen oder hineinziehen.", "FileDrop acceptsFile"),
      entry("Selection", "Mehrfachauswahl mit Sammelaktionen.", "SelectionCheckbox BulkBar selectionState toggleSelected toggleAllSelected"),
      entry("ColorField", "Farbwahl mit eigenen Farben.", "ColorField colorFieldModule customColorsSet"),
    ],
  },
  {
    title: "Datum und Zeit",
    entries: [
      entry("DateField", "Datum tippen oder im Kalender wählen.", "DateField CalendarPopover"),
      entry("WeekField", "Kalenderwoche wählen.", "WeekField"),
      entry("TimeField", "Uhrzeit über zwei Räder.", "TimeField Wheel"),
      entry("Datumshelfer", "ISO-Daten rechnen und formatieren.", "formatDate formatShort nextMonday weeksBetween firstOfMonth firstOfQuarter isoWeekOf mondayOf mondayOfIsoWeek addDays toIso parseIso pad MONTH_NAMES WEEKDAY_NAMES WEEKDAY_SHORT"),
      entry("Dauer", "Millisekunden und Sekunden als lesbarer Text.", "formatDuration durationText GERMAN_DURATION_UNITS"),
    ],
  },
  {
    title: "Layout und Navigation",
    entries: [
      entry("Tabs", "Reiter, Auswahl liegt im Store.", "Tabs useActiveTab useEffectiveTab effectiveTab tabSelected tabsModule"),
      entry("Sidebar", "Einklappbare Seitenleiste.", "Sidebar"),
      entry("Collapsible", "Einklappbare Karte.", "Collapsible"),
      entry("WizardSteps", "Schrittanzeige.", "WizardSteps"),
      entry("SwipeRow", "Zeile mit Aktionen per Wischen.", "SwipeRow"),
      entry("List", "Einstellungen in Gruppen: Zeilen, Werte, Schalter.", "ListGroup ListRow SwitchRow"),
      entry("StackList", "Sortierbare Liste, mehrere Zeilen ziehen als Stapel.", "StackList"),
      entry("Reihenfolge", "Verschiebt Zeilen als Block, ohne Oberfläche.", "moveBlock shiftBlock"),
    ],
  },
  {
    title: "Anzeige und Laden",
    entries: [
      entry("StatusPill", "Kurzer farbiger Status.", "StatusPill"),
      entry("InfoTip", "Hinweis neben einer Überschrift.", "InfoTip"),
      entry("RichText", "Sichere Markdown-Teilmenge.", "RichText"),
      entry("EmptyState", "Leerer Zustand mit nächstem Schritt.", "EmptyState"),
      entry("StatTile", "Kennzahlen, einzeln oder als Raster.", "StatTile StatGrid"),
      entry("Sparkline", "Kleine Verlaufslinie ohne Achsen.", "Sparkline"),
      entry("Spinner", "Dreht, solange etwas läuft.", "Spinner"),
      entry("ProgressBar", "Fortschritt mit oder ohne Prozent.", "ProgressBar"),
      entry("Skeleton", "Platzhalter in der Form des Inhalts.", "Skeleton SkeletonLines SkeletonGrid Loading"),
      entry("Ghost", "Platzhalter genau in der Größe des echten Inhalts.", "Ghost"),
      entry("EffectImage", "Ein Pixelbild in Seltenheiten umfärben.", "EffectImage RARITY_TIERS MODIFIER_EFFECTS shades"),
      entry("CoverGlow", "Schein aus dem Cover.", "CoverGlow"),
      entry("GlassSurface", "Glasscheibe.", "GlassSurface"),
      entry("ShaderBackground", "Animierte Hintergründe.", "ShaderBackground SCENES sceneOf sceneOfDay", "/backgrounds"),
    ],
  },
  {
    title: "Dialoge und Rückmeldung",
    entries: [
      entry("Modal", "Dialog mit Titel, Inhalt und Aktionen.", "Modal DialogFrame dialogsModule saveDialogBox dialogBoxesLoaded dialogBoxesReset dialogBoxSaved dialogClosed dialogLimitSet dialogOpened morphDialog"),
      entry("Sheet", "Dialog, auf dem Handy als Blatt von unten.", "Sheet"),
      entry("UndoBar", "Zurückholen statt vorher nachfragen.", "UndoBar"),
      entry("ConfirmView", "Ja-oder-Nein-Rückfrage.", "ConfirmView confirmModule"),
      entry("Notice", "Eine Meldung mit Tonart.", "Notice"),
      entry("Toasts", "Kurzmeldungen und Banner aus dem Store.", "ToastStack BannerStack showToast dismissToast showBanner dismissBanner feedbackModule"),
      entry("ActivityIndicator", "Zeigt, was gerade läuft.", "ActivityIndicator createActivitySink taskStarted taskSlow taskEnded activityModule"),
      entry("Jobs", "Fortschritt langer Vorgänge.", "JobSteps JobProgress jobViewSet jobViewCleared jobAutoCloseSet jobsModule"),
      entry("Updater", "Update- und Änderungsdialog.", "UpdateDialog ChangelogDialog updaterModule"),
    ],
  },
  {
    title: "Module und Theme",
    entries: [
      entry("Theme", "Hell/Dunkel und Paletten.", "ThemeToggle PaletteSelect themeModule PALETTES PALETTE_TOKENS paintPalette paletteColors findPalette effectiveMode nextMode useThemePaint useSystemDark subscribeToSystemTheme"),
      entry("portalTheme", "Aussehen an Dialogfenster weitergeben.", "portalThemeModule portalThemeSet applyPortalTheme"),
      entry("LoginGate", "Anmeldung vor der App.", "LoginGate useAuth createAuthApi authModule"),
      entry("AdminConsole", "Status, Sitzungen und Log eines Servers.", "createAdminConsole useAdminPanel selectAdminPanel matchesLogFilter ADMIN_TEXTS ADMIN_ALL adminLogAppended adminPanelPatched adminSignedIn adminConsoleModule"),
    ],
  },
  {
    title: "Nachrichten und Sprache",
    entries: [
      entry("MessageComposer", "Editor mit Formatierung, Bild und GIF.", "MessageComposer prepareMessage readImage fetchImage MAX_MESSAGE_CHARS MAX_RICH_TEXT_CHARS MAX_IMAGE_BYTES ACCEPTED_IMAGES editorText", "/messages"),
      entry("MessageText", "Nachricht anzeigen samt Linkvorschau.", "MessageText MessageLinkPreview messageInlineParts messagePlainText messageLinks firstPreviewLink LIST_ITEM", "/messages"),
      entry("Giphy", "GIFs suchen und anzeigen.", "GiphyPicker GiphyMessage GiphyAttribution GiphySource searchGiphy lookupGif validGiphyKey MAX_GIPHY_QUERY_CHARS", "/messages"),
      entry("i18n", "Mehrsprachigkeit mit Sprachumschalter.", "createI18n LanguageSwitcher", "/i18n"),
    ],
  },
  {
    title: "Hooks, Store und HTTP",
    entries: [
      entry("Interaktion", "Schließen, Fokus, Tastenkürzel, Scrollen.", "useDismiss useFocusScope useShortcut matchesShortcut useStickToEnd"),
      entry("Zeit und Eingaben", "Uhr, Intervall, Eingabepuffer.", "useInterval useNow useInputBuffer useInputQueue"),
      entry("Zustand und Bewegung", "Browser-Speicher, sofortige Rückmeldung, gleitende Listen.", "useStoredState readStored writeStored useOptimistic useFlip motionMs"),
      entry("Store", "Den Lib-Store in die App hängen.", "createAppStore createAppHooks createReactLibReducers reactLibReducer REACT_LIB_STATE_KEY ALL_REACT_LIB_MODULES selectReactLib useReactLibDispatch useReactLibSelector useReactLibStore useReactLibThunk configureReactLib reactLibHandlers"),
      entry("HTTP", "JSON-Client lokaler Programme.", "createApiClient ApiError errorMessage readLaunchToken DEFAULT_API_TEXTS"),
      entry("Server-Verbindung", "Merkt, ob der lokale Server noch lebt.", "useServerLifeline reportWindowClosed"),
    ],
  },
  {
    title: "Nur React Native",
    entries: [
      entry("NativeUi", "Farben, Icons und Abstände der App an die Bausteine geben.", "configureNativeUi useNativeUi nativeStyles", "/native"),
      entry("Field", "Rahmen eines Textfelds, der den Fokusring mit seinen Knöpfen teilt.", "Field", "/native"),
      entry("Bewegung", "Druckgefühl, Ein- und Ausblenden, weniger Bewegung.", "Fold withFeedback withTint usePresence useReducedMotion", "/native"),
      entry("nativeColors", "Eine Palette der Lib als Farben für Native.", "nativeColors", "/native/palettes"),
    ],
  },
  {
    title: "Tests",
    entries: [
      entry("Testhilfen", "Rendern mit Store, Fakes und DOM-Stubs.", "renderWithStore renderHookWithStore createTestStore libState renderWithLibStore resetReactLib fakeAuthApi FakeEventSource installDomStubs", "/testing"),
    ],
  },
];
