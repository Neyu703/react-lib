// The native side of the catalogue, drawn by react-native-web. Same ids as EXAMPLES, so a card shows both.
import { useEffect, type ReactNode } from "react";
import { Text, TextInput, View } from "react-native";

import * as native from "../../src/native/index.js";
import { nativeColors } from "../../src/native/palettes.js";
import { effectiveMode, findPalette, useSystemDark } from "../../src/modules/theme/index.js";
import { Live, MENU, OPTIONS } from "./shared.js";
import { useGallerySelector } from "./store.js";

/** Paints the native examples in the palette of the page. */
export function useNativePalette(): void {
  const { mode, palette } = useGallerySelector((state) => state.theme);
  const systemDark = useSystemDark();
  useEffect(() => {
    native.configureNativeUi({ colors: nativeColors(findPalette(palette), effectiveMode(mode)) });
  }, [mode, palette, systemDark]);
}

// A component, as an example itself is called conditionally and may use no hook.
const Label = ({ children }: { children: string }) => <Text style={{ color: native.useNativeUi().colors.label }}>{children}</Text>;
const nothing = (): void => undefined;
const row = (children: ReactNode): ReactNode => <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>{children}</View>;

export const NATIVE_EXAMPLES: Record<string, () => ReactNode> = {
  Button: () =>
    row(
      <>
        <native.Button variant="primary">Speichern</native.Button>
        <native.Button>Abbrechen</native.Button>
        <native.Button variant="plain">Mehr</native.Button>
        <native.Button variant="danger-outline">Löschen</native.Button>
        <native.Button loading>Lädt</native.Button>
        <native.Button disabled>Gesperrt</native.Button>
      </>,
    ),
  IconButton: () =>
    row(
      <>
        <native.IconButton icon="search" label="Suchen" />
        <native.IconButton icon="close" label="Schließen" tinted />
      </>,
    ),
  Chip: () => (
    <native.Chip onRemove={nothing} removeLabel="Filter Audio entfernen">
      Audio
    </native.Chip>
  ),
  SearchField: () => <Live start="">{(value, set) => <native.SearchField id="n-search" label="Ort suchen" value={value} onChange={set} />}</Live>,
  Field: () => (
    <native.Field>{(input) => <TextInput {...input} aria-label="Adresse" placeholder="Adresse" />}</native.Field>
  ),
  Select: () => <Live<string> start="week">{(value, set) => <native.Select id="n-select" label="Zeitraum" value={value} onChange={set} options={OPTIONS} />}</Live>,
  Segmented: () => <Live<string> start="week">{(value, set) => <native.Segmented id="n-segmented" label="Zeitraum" value={value} onPick={set} options={OPTIONS} />}</Live>,
  Switch: () => (
    <Live<boolean> start>
      {(value, set) => (
        <native.Switch checked={value} onChange={set}>
          Benachrichtigungen
        </native.Switch>
      )}
    </Live>
  ),
  EmptyState: () => (
    <native.EmptyState title="Noch keine Einträge" icon="search" action={<native.Button variant="primary">Eintrag anlegen</native.Button>}>
      Sobald du etwas anlegst, steht es hier.
    </native.EmptyState>
  ),
  ProgressBar: () => (
    <View style={{ gap: 16 }}>
      <native.ProgressBar label="Export" value={60} />
      <native.ProgressBar label="Suche" />
    </View>
  ),
  Notice: () => (
    <View style={{ gap: 8 }}>
      <native.Notice tone="ok">Gespeichert</native.Notice>
      <native.Notice tone="error" action={{ label: "Erneut", onClick: nothing }}>
        Keine Verbindung
      </native.Notice>
    </View>
  ),
  ExternalLink: () => <native.ExternalLink href="https://github.com/Neyu703/react-lib">react-lib auf GitHub</native.ExternalLink>,
  UndoBar: () => <native.UndoBar onUndo={nothing}>3 Einträge entfernt</native.UndoBar>,
  ActionBar: () => (
    <native.ActionBar
      label="Auswahl"
      actions={[
        { id: "find", icon: "search", label: "Suchen", onClick: nothing },
        { id: "remove", icon: "close", label: "Entfernen", onClick: nothing },
      ]}
    />
  ),
  Sheet: () => (
    <Live start={false}>
      {(open, set) => (
        <>
          <native.Button onClick={() => set(true)}>Blatt öffnen</native.Button>
          <native.Sheet open={open} onClose={() => set(false)} title="Bericht">
            <native.Notice tone="info">Der Bericht wurde erstellt.</native.Notice>
          </native.Sheet>
        </>
      )}
    </Live>
  ),
  List: () => (
    <Live start={false}>
      {(on, set) => (
        <native.ListGroup title="Darstellung" footer="Gilt nur auf diesem Gerät.">
          <native.ListRow label="Farbthema" value="Nord" trailing="page" onClick={nothing} />
          <native.SwitchRow label="Automatisch speichern" checked={on} onChange={set} />
          <native.ListRow label="Zurücksetzen" onClick={nothing} />
        </native.ListGroup>
      )}
    </Live>
  ),
  StatusPill: () =>
    row(
      <>
        <native.StatusPill tone="ok">Läuft</native.StatusPill>
        <native.StatusPill tone="warn">Langsam</native.StatusPill>
        <native.StatusPill tone="fail">Fehler</native.StatusPill>
        <native.StatusPill tone="neutral">Aus</native.StatusPill>
      </>,
    ),
  Spinner: () =>
    row(
      <>
        <native.Spinner />
        <native.Spinner small />
      </>,
    ),
  Skeleton: () => (
    <View style={{ gap: 16 }}>
      <native.Skeleton width={40} circle />
      <native.Loading loading />
      <native.SkeletonGrid rows={2} columns={3} cellHeight={32} />
    </View>
  ),
  StatTile: () => (
    <native.StatGrid>
      <native.StatTile label="Umsatz" value="12.480" unit="€" change={{ direction: "up", text: "12 % mehr als im Vormonat", good: true }} />
      <native.StatTile label="Offene Fälle" value={7} change={{ direction: "same", text: "wie gestern" }} />
    </native.StatGrid>
  ),
  Collapsible: () => (
    <Live start={false}>
      {(collapsed, set) => (
        <native.Collapsible title="Lieferadresse" collapsed={collapsed} onToggle={() => set(!collapsed)}>
          <native.Notice tone="info">Lager Nord, Tor 3</native.Notice>
        </native.Collapsible>
      )}
    </Live>
  ),
  RulerDial: () => <Live start={40}>{(value, set) => <native.RulerDial label="Gewicht" value={value} onChange={set} />}</Live>,
  CompareSlider: () => (
    <Live start={50}>
      {(value, set) => (
        <native.CompareSlider
          label="Bearbeitung vergleichen"
          value={value}
          onChange={set}
          before={<View style={{ height: 160, backgroundColor: "#5b606b" }} />}
          after={<View style={{ height: 160, backgroundColor: "#0b3d7a" }} />}
        />
      )}
    </Live>
  ),
  MorphMenu: () => row(<native.MorphMenu label="Erstellen" items={MENU} onSelect={() => undefined} />),
  Stepper: () => <Live start={4}>{(value, set) => row(<native.Stepper label="Menge" value={value} onChange={set} min={0} max={99} />)}</Live>,
  NumberField: () => (
    <Live<number | null> start={12.5}>{(value, set) => <native.NumberField label="Gewicht" value={value} onChange={set} min={0} max={100} unit="kg" />}</Live>
  ),
  Selection: () => (
    <Live<string[]> start={["Berlin"]}>
      {(picked, set) => (
        <View>
          {["Berlin", "Hamburg"].map((city) => (
            <View key={city} style={{ flexDirection: "row", alignItems: "center" }}>
              <native.SelectionCheckbox
                label={`${city} wählen`}
                checked={picked.includes(city)}
                onChange={(on) => set(native.toggleSelected(picked, city, on))}
              />
              <Label>{city}</Label>
            </View>
          ))}
          <native.BulkBar count={picked.length} onClear={() => set([])}>
            <native.Button size="small">Exportieren</native.Button>
          </native.BulkBar>
        </View>
      )}
    </Live>
  ),
  Bewegung: () => (
    <Live start={false}>
      {(isOpen, set) => (
        <>
          <native.Button onClick={() => set(!isOpen)}>{isOpen ? "Zuklappen" : "Aufklappen"}</native.Button>
          <native.Fold isOpen={isOpen}>
            <native.Notice tone="info">Nichts darunter springt.</native.Notice>
          </native.Fold>
        </>
      )}
    </Live>
  ),
  NativeUi: () => <Label>Farben, Icons und Abstand der App</Label>,
};
