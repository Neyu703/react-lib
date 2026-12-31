/** The palette slots in the order of `Palette.light` / `Palette.dark`, with the lib token each one paints. */
export const PALETTE_TOKENS = [
  "bg-grouped",
  "bg-card",
  "label",
  "label-secondary",
  "separator",
  "tint",
  "on-tint",
  "tint-soft",
  "green",
  "green-soft",
  "orange",
  "orange-soft",
  "red",
  "red-soft",
] as const;

/** One colour per entry of `PALETTE_TOKENS`. */
export type PaletteColors = readonly string[];

/** A colour palette; `null` means the palette only exists in the other mode (the first palette fills in). */
export interface Palette {
  id: string;
  name: string;
  light: PaletteColors | null;
  dark: PaletteColors | null;
}

export type ThemeMode = "auto" | "light" | "dark";
export type ResolvedMode = "light" | "dark";

/** What `saveTheme` receives: the stored choice of an app. */
export interface ThemeChoice {
  mode: ThemeMode;
  palette: string;
}

export const PALETTES: readonly Palette[] = [
  {
    id: "windows",
    name: "Windows",
    light: ["#f3f3f3", "#ffffff", "#1b1b1b", "#5b5b5b", "#e0e0e0", "#0067c0", "#ffffff", "#e5f1fb", "#0f6b0f", "#dff3df", "#8a5100", "#fff4ce", "#b3261e", "#fde7e9"],
    dark: ["#202020", "#2b2b2b", "#ffffff", "#c5c5c5", "#404040", "#60cdff", "#00263d", "#223a4d", "#6ccb5f", "#1e3a1e", "#fce100", "#433519", "#ff99a4", "#442726"] },
  {
    id: "standard",
    name: "Blue",
    light: ["#f4f6fa", "#ffffff", "#1b2433", "#66728a", "#e2e7f0", "#2f6df6", "#ffffff", "#e8efff", "#1a8a4a", "#e4f6ec", "#a96a00", "#fff3de", "#c8312e", "#fde9e8"],
    dark: ["#0f1420", "#171e2d", "#e6ebf5", "#93a0ba", "#263049", "#5b8cff", "#0b1020", "#1c2a4d", "#4cc98a", "#14301f", "#f0b04a", "#382a10", "#ff7a76", "#3a1918"] },
  {
    id: "nord",
    name: "Nord",
    light: ["#eceff4", "#ffffff", "#2e3440", "#5e6a82", "#d8dee9", "#5e81ac", "#ffffff", "#e1e8f2", "#3f7d4e", "#e3f1e6", "#a86f1c", "#f7ecd6", "#bf616a", "#f6e3e5"],
    dark: ["#2e3440", "#3b4252", "#eceff4", "#a3adc2", "#4c566a", "#88c0d0", "#2e3440", "#455364", "#a3be8c", "#3d4a3e", "#ebcb8b", "#51482f", "#bf616a", "#51353b"] },
  {
    id: "solarized",
    name: "Solarized",
    light: ["#fdf6e3", "#fffaf0", "#3c545c", "#6b7c80", "#e4ddc6", "#268bd2", "#ffffff", "#dfeaee", "#6f8a00", "#eef0d0", "#b58900", "#f6ecc8", "#dc322f", "#f9dcd4"],
    dark: ["#002b36", "#073642", "#d5dcdc", "#839496", "#124a57", "#4aa3df", "#002b36", "#0d4655", "#9bb300", "#1d4030", "#d9a520", "#3d3b12", "#ef5a55", "#4a2424"] },
  {
    id: "gruvbox",
    name: "Gruvbox",
    light: ["#fbf1c7", "#f9f5d7", "#3c3836", "#7c6f64", "#ebdbb2", "#076678", "#fbf1c7", "#dfe3c8", "#79740e", "#ecebc0", "#b57614", "#f5e2b0", "#9d0006", "#f6d5c8"],
    dark: ["#282828", "#32302f", "#ebdbb2", "#a89984", "#504945", "#83a598", "#282828", "#3b4a4d", "#b8bb26", "#3a3b1c", "#fabd2f", "#4a3b14", "#fb4934", "#4c2320"] },
  {
    id: "dracula",
    name: "Dracula",
    light: null,
    dark: ["#282a36", "#343746", "#f8f8f2", "#a9b0d0", "#44475a", "#bd93f9", "#282a36", "#44425e", "#50fa7b", "#28403a", "#f1fa8c", "#4a4a2c", "#ff5555", "#4d2a33"] },
  {
    id: "rosepine",
    name: "Rosé Pine",
    light: ["#faf4ed", "#fffaf3", "#575279", "#797593", "#e4dccf", "#907aa9", "#ffffff", "#ece3ee", "#56949f", "#dcebec", "#ea9d34", "#f8e8cf", "#b4637a", "#f2dde1"],
    dark: ["#191724", "#1f1d2e", "#e0def4", "#908caa", "#2a273f", "#c4a7e7", "#191724", "#312d4a", "#9ccfd8", "#223a40", "#f6c177", "#4a3a24", "#eb6f92", "#4a2434"] },
  {
    id: "catppuccin",
    name: "Catppuccin",
    light: ["#eff1f5", "#ffffff", "#4c4f69", "#6c6f85", "#ccd0da", "#1e66f5", "#ffffff", "#dce6fd", "#40a02b", "#e0f1db", "#df8e1d", "#fbeccf", "#d20f39", "#f9dce2"],
    dark: ["#1e1e2e", "#313244", "#cdd6f4", "#a6adc8", "#45475a", "#89b4fa", "#1e1e2e", "#2f3b5c", "#a6e3a1", "#2d4235", "#f9e2af", "#4a4230", "#f38ba8", "#4d2e3a"] },
  {
    id: "tokyonight",
    name: "Tokyo Night",
    light: ["#e1e2e7", "#f0f0f5", "#343b58", "#68709a", "#c4c8da", "#2e7de9", "#ffffff", "#d3e1f8", "#587539", "#dde8d0", "#8c6c3e", "#efe3cc", "#f52a65", "#fbd9e2"],
    dark: ["#1a1b26", "#24283b", "#c0caf5", "#8089b3", "#343b58", "#7aa2f7", "#1a1b26", "#2a3a66", "#9ece6a", "#2b3a2a", "#e0af68", "#473a24", "#f7768e", "#4a2833"] },
  {
    id: "github",
    name: "GitHub",
    light: ["#f6f8fa", "#ffffff", "#1f2328", "#656d76", "#d0d7de", "#0969da", "#ffffff", "#ddf4ff", "#1a7f37", "#dafbe1", "#9a6700", "#fff8c5", "#cf222e", "#ffebe9"],
    dark: ["#0d1117", "#161b22", "#e6edf3", "#8d96a0", "#30363d", "#2f81f7", "#ffffff", "#10294d", "#3fb950", "#12301d", "#d29922", "#3a2d0c", "#f85149", "#43181a"] },
  {
    id: "one",
    name: "One",
    light: ["#fafafa", "#ffffff", "#383a42", "#696c77", "#e5e5e6", "#4078f2", "#ffffff", "#e4ecfd", "#50a14f", "#e3f1e2", "#c18401", "#f8ecce", "#e45649", "#fbe3e0"],
    dark: ["#282c34", "#2f343e", "#abb2bf", "#8b93a3", "#3e4451", "#61afef", "#282c34", "#2c3f5a", "#98c379", "#2f3f2c", "#e5c07b", "#473f2a", "#e06c75", "#4a2c31"] },
  {
    id: "everforest",
    name: "Everforest",
    light: ["#f3efda", "#fffbef", "#5c6a72", "#829181", "#e6e2cc", "#3a94c5", "#ffffff", "#dcebe9", "#8da101", "#eef0cf", "#dfa000", "#f7ecc4", "#f85552", "#fbdcd6"],
    dark: ["#2d353b", "#343f44", "#d3c6aa", "#9da9a0", "#475258", "#7fbbb3", "#2d353b", "#3a514f", "#a7c080", "#3a4a37", "#dbbc7f", "#4d4630", "#e67e80", "#503538"] },
  {
    id: "monokai",
    name: "Monokai",
    light: null,
    dark: ["#272822", "#31322b", "#f8f8f2", "#a6a68f", "#49483e", "#66d9ef", "#272822", "#2f4a4f", "#a6e22e", "#34421f", "#e6db74", "#4a4727", "#f92672", "#4d2036"] },
  {
    id: "kanagawa",
    name: "Kanagawa",
    light: null,
    dark: ["#1f1f28", "#2a2a37", "#dcd7ba", "#a09f8a", "#363646", "#7e9cd8", "#1f1f28", "#2d3a5a", "#98bb6c", "#2f3d2a", "#e6c384", "#473f2a", "#e46876", "#4a2b31"] },
  {
    id: "grau",
    name: "Gray",
    light: ["#e9eaec", "#f5f5f6", "#222428", "#5f636b", "#d0d2d6", "#4b5563", "#ffffff", "#dcdee2", "#2f7d4f", "#dcebe2", "#946200", "#efe5cc", "#b83a37", "#f1dddc"],
    dark: ["#17181a", "#212225", "#e4e5e8", "#9a9ea6", "#33353a", "#aab2bf", "#17181a", "#30333a", "#5fc58a", "#1c3126", "#e2b04f", "#3a2f14", "#ef7b77", "#3c1f1e"] },
  {
    id: "schiefer",
    name: "Slate",
    light: ["#e2e8f0", "#f8fafc", "#0f172a", "#526077", "#cbd5e1", "#475569", "#ffffff", "#d5dde9", "#15803d", "#d9eee0", "#a16207", "#f2e8c8", "#b91c1c", "#f5dcdc"],
    dark: ["#0f172a", "#1e293b", "#e2e8f0", "#94a3b8", "#334155", "#94a3b8", "#0f172a", "#2b3a52", "#4ade80", "#173626", "#fbbf24", "#3d3012", "#f87171", "#421d1d"] },
  {
    id: "stein",
    name: "Stone",
    light: ["#e7e5e4", "#f5f5f4", "#1c1917", "#5f5a56", "#d3cfcc", "#57534e", "#ffffff", "#dedad7", "#3f7d3a", "#dfebd9", "#995c0a", "#f0e3c9", "#b0352f", "#f1dcd9"],
    dark: ["#1c1917", "#292524", "#e7e5e4", "#a8a29e", "#44403c", "#d6d3d1", "#1c1917", "#3a3532", "#7ccf72", "#25361f", "#e8b04a", "#3d2f14", "#f08077", "#402420"] },
];
