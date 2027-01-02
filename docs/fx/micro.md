# Micro

Stand pro Zeile: abgedeckt, teilweise oder offen. Ein Baustein deckt selten auf Anhieb jeden Effekt seiner Zeile ab.

## Exporte

`SlideConfirm` (schieben zum Bestätigen), `UndoButton` (Aktion mit Rücknahmefrist), `SendButton` (`plane`/`fold`/`sling`), `ToggleBurst` (Herz, Glocke, Stern), `FlipCard`, `Checkbox`, `RadioGroup`, `GlideList`, `Slider` (ein oder zwei Griffe), `ScrubField`, `CodeInput`, `Rating`, `SecretField`; `LatticeLoader`, `StatusMark`, `CometDial`, `SloshGauge`, `SignalOrb`, `ContextMeter`, `ActivityRibbon`, `ThoughtLine`; `SwipeToast`, `Discard` (`shred`/`crumple`), `TearTicket`, `Dodge`, `FanStack` (`pins`/`cards`/`folder`), `ChapterRail`, `WarmTooltip`, `FocusLens`; `AgentGate`, `AgentRelay`, `CallChip`, `PromptBar` (Vorschlag und @-Erwähnungen), `RefineFrame`, `RewriteDiff`, `VoicePill`; dazu `Switch variant="squish"` und `Segmented variant="rubber"`.

## Zuordnung

| Baustein | deckt ab | Quelle |
|---|---|---|
| ActionButtons: Knöpfe mit Rückmeldung | HoldButton, FuseButton, FlyingButton, SlingButton, SlideCommit, FoldSend, BellToggle, PulseHeart, FlipCard | selbst; HoldButton gibt es schon |
| Pickers: Schalter, Auswahl, Regler | SquishSwitch, JellyRadio, SpringCheck, RubberSegment, GlideSelect, WakeSlider, TimeWheel, TrimRange, ScrubField, CodeSlots, PeekRating, KeyReveal | selbst; Switch, Segmented, Wheel gibt es schon |
| Gauges: Status, Lader, Anzeigen | LatticeLoader, StatusMark, CometDial, SloshGauge, SignalOrb, ContextMeter, ActivityRibbon, ThoughtLine | selbst |
| Dismiss: Listen, Wegwischen, Hinweise | SwipeRow, SwipeToast, Shredder, PaperCrumple, TearTicket, DodgeField, PinCluster, SourceStack, FolderFloat, ChapterRail, WarmTooltip, FocusLens, BranchedMenu | selbst; SwipeRow, InfoTip, ContextSubmenu gibt es schon |
| Assistant: Chat- und Agent-Bausteine | AgentGate, AgentRelay, CallChip, GhostComplete, MentionDeck, PromptBar, RefineFrame, RewriteDiff, VoicePill, VoiceGlow | selbst |

Stand:

- Knöpfe (#83): **abgedeckt.** HoldButton = `HoldButton`, FuseButton = `UndoButton`, FlyingButton/SlingButton/FoldSend = `SendButton`, SlideCommit = `SlideConfirm`, BellToggle/PulseHeart = `ToggleBurst`, FlipCard = `FlipCard`. Alles selbst geschrieben.
- Schalter, Auswahl, Regler (#84): **abgedeckt.** SquishSwitch = `Switch` squish, RubberSegment = `Segmented` rubber, JellyRadio = `RadioGroup`, SpringCheck = `Checkbox`, GlideSelect = `GlideList`, WakeSlider/TrimRange = `Slider`, TimeWheel = vorhandenes `Wheel`/`TimeField` (zusammengelegt), ScrubField = `ScrubField`, CodeSlots = `CodeInput`, PeekRating = `Rating`, KeyReveal = `SecretField`.
- Anzeigen und Lader (#85): **abgedeckt.** Je Effekt ein gleichnamiger oder sinngleicher Baustein: LatticeLoader, StatusMark, CometDial, SloshGauge, SignalOrb, ContextMeter, ActivityRibbon, ThoughtLine.
- Listen, Wegwischen, Hinweise (#86): **abgedeckt.** SwipeRow = vorhandenes `SwipeRow`, SwipeToast = `SwipeToast`, Shredder/PaperCrumple = `Discard`, TearTicket = `TearTicket`, DodgeField = `Dodge`, PinCluster/SourceStack/FolderFloat = `FanStack`, ChapterRail = `ChapterRail`, WarmTooltip = `WarmTooltip`, FocusLens = `FocusLens`, BranchedMenu = vorhandenes `ContextMenu` mit `ContextSubmenu` (zusammengelegt).
- Chat- und Agent-Bausteine (#87): **abgedeckt.** AgentGate, AgentRelay, CallChip, RefineFrame, RewriteDiff, VoicePill als gleichnamige Bausteine; GhostComplete und MentionDeck = `PromptBar` mit `suggest` und `mentions` (zusammengelegt).

## Status und Stimme

- `SignalOrb variant="dots"`: Punktschwarm, der sich je Status anders bewegt (`idle`, `listening`, `thinking`, `searching`, `speaking`).
- `VoiceGlow` (`level`, `active`): Schein am unteren Rand eines Eingabefelds, der mit der Lautstärke steigt. Den Pegel misst die App, die Lib fasst das Mikrofon nicht an. Andere Eckenradien: `--fx-voiceglow-radius`.
