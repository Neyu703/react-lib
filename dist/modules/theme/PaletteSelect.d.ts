import { type Palette, type ThemeMode } from "../../shared/palettes.js";
export interface PaletteSelectProps {
    mode: ThemeMode;
    palette: string;
    onChange: (palette: string) => void;
    /** Own palette list; default `PALETTES`. */
    palettes?: readonly Palette[];
    /** The list opens below (`down`) or above (`up`) the button. */
    direction?: "down" | "up";
    /** Prefix of the button, e.g. "Palette: ". */
    buttonLabel?: string;
    /** Tooltip of the button and aria-label of the list. */
    title?: string;
    listLabel?: string;
    /** Note behind a palette that exists in the other mode only; gets the mode that is missing ("light" or "dark"). */
    onlyNote?: (missing: "light" | "dark") => string;
    /** Display names by id, for apps that show the palettes in their own language. */
    names?: Record<string, string>;
}
/** Palette button with a list of swatches: hovering or focusing previews a palette, a click or Enter applies it and calls `saveTheme`, closing discards the preview. */
export declare function PaletteSelect({ mode, palette, onChange, palettes, direction, buttonLabel, title, listLabel, onlyNote, names, }: PaletteSelectProps): import("react").JSX.Element;
