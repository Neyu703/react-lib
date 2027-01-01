import { Children, isValidElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import type { ListGroupContract, ListRowContract, SwitchRowContract } from "../shared/contracts.js";
import { NO_SELECT, RADIUS_PANEL, withTint } from "./feedback.js";
import { Glyph, type NativeIcon } from "./Glyph.js";
import { useIsLargeText, useLineLimit } from "./largeText.js";
import { SwitchTrack } from "./Switch.js";
import { nativeStyles, useNativeUi } from "./ui.js";

const ROW_PADDING = 16;

const useStyles = nativeStyles((colors) =>
  StyleSheet.create({
    group: { gap: 8 },
    title: { color: colors.labelSecondary, fontSize: 13, fontWeight: "600", paddingHorizontal: ROW_PADDING },
    footer: { color: colors.labelTertiary, fontSize: 13, lineHeight: 18, paddingHorizontal: ROW_PADDING },
    body: { backgroundColor: colors.bgCard, borderRadius: RADIUS_PANEL, overflow: "hidden" },
    line: { height: StyleSheet.hairlineWidth, marginLeft: ROW_PADDING, backgroundColor: colors.separatorStrong },
    row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 48, paddingHorizontal: ROW_PADDING, paddingVertical: 8 },
    active: { backgroundColor: colors.tintSoft },
    locked: { opacity: 0.5 },
    tile: { width: 30, height: 30, borderRadius: 8, alignItems: "center", justifyContent: "center" },
    label: { flexGrow: 1, flexShrink: 1, color: colors.label, fontSize: 16, ...NO_SELECT },
    texts: { flexGrow: 1, flexShrink: 1, flexDirection: "row", alignItems: "center", gap: 12 },
    // Side by side, large texts would leave each other a word's width at most.
    textsLarge: { flexDirection: "column", alignItems: "stretch", gap: 2 },
    labelLarge: { flexGrow: 0 },
    valueLarge: { maxWidth: "100%" },
    action: { color: colors.tintLabel },
    // Keeps its width: the label can wrap, a short value would end up as "O…".
    value: { flexShrink: 0, maxWidth: "55%", color: colors.labelSecondary, fontSize: 15, ...NO_SELECT },
  }),
);

/** A titled block of rows on one shared surface, separated by hairlines. */
export function ListGroup({ title, footer, children }: ListGroupContract) {
  const styles = useStyles();
  const rows = Children.toArray(children).filter(isValidElement);
  return (
    <View style={styles.group}>
      {title && (
        <Text style={styles.title} role="heading">
          {title}
        </Text>
      )}
      <View style={styles.body}>
        {rows.map((row, index) => (
          <View key={row.key}>
            {index > 0 && <View style={styles.line} />}
            {row}
          </View>
        ))}
      </View>
      {footer && <Text style={styles.footer}>{footer}</Text>}
    </View>
  );
}

function IconTile({ icon, color }: { icon: NativeIcon; color: string | undefined }) {
  const styles = useStyles();
  return (
    <View style={[styles.tile, { backgroundColor: color }]}>
      <Glyph icon={icon} size={18} color="#ffffff" />
    </View>
  );
}

/** A row that opens a page, picks a value, does something or only shows a value. */
export function ListRow({
  label,
  value,
  icon,
  iconColor,
  onClick,
  disabled = false,
  current = false,
  trailing,
}: Omit<ListRowContract, "icon"> & { icon?: NativeIcon }) {
  const styles = useStyles();
  const isLarge = useIsLargeText();
  const lineLimit = useLineLimit();
  const { colors } = useNativeUi();
  const isChoice = trailing === "chosen" || trailing === "unchosen";
  const content = (
    <>
      {icon ? <IconTile icon={icon} color={iconColor} /> : null}
      <View style={[styles.texts, isLarge && styles.textsLarge]}>
        <Text style={[styles.label, isLarge && styles.labelLarge, onClick && !trailing && styles.action]}>{label}</Text>
        {value !== undefined && (
          <Text style={[styles.value, isLarge && styles.valueLarge]} numberOfLines={lineLimit}>
            {value}
          </Text>
        )}
      </View>
      {trailing === "page" && <Glyph icon="open" size={18} color={colors.labelTertiary} />}
      {trailing === "chosen" && <Glyph icon="check" size={20} color={colors.tintLabel} />}
    </>
  );
  if (!onClick) return <View style={styles.row}>{content}</View>;
  return (
    <Pressable
      style={withTint([styles.row, current && styles.active, disabled && styles.locked], styles.active)}
      onPress={() => onClick()}
      disabled={disabled}
      role={isChoice ? "radio" : "button"}
      // Spelled out, or an icon's glyph would be read as part of the name.
      aria-label={value ? `${label}, ${value}` : label}
      aria-checked={isChoice ? trailing === "chosen" : undefined}
      {...(current ? { "aria-current": "page" } : {})}
    >
      {content}
    </Pressable>
  );
}

/** A row that switches something on or off; the whole row is the target. */
export function SwitchRow({ label, checked, onChange, icon, iconColor, disabled = false }: Omit<SwitchRowContract, "icon"> & { icon?: NativeIcon }) {
  const styles = useStyles();
  return (
    <Pressable
      style={withTint([styles.row, disabled && styles.locked], styles.active)}
      onPress={() => onChange(!checked)}
      disabled={disabled}
      role="switch"
      aria-checked={checked}
      aria-label={label}
    >
      {icon ? <IconTile icon={icon} color={iconColor} /> : null}
      <Text style={styles.label}>{label}</Text>
      <SwitchTrack checked={checked} />
    </Pressable>
  );
}
