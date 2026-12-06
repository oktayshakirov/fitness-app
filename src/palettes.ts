/** Colour tokens for both schemes. No React Native imports, so node tests can read them. */
export type Scheme = "dark" | "light";

const dark = {
  bg: "#16181D",
  surface: "#202228",
  surface2: "#292C32",
  surface3: "#34373E",
  separator: "rgba(255,255,255,0.08)",
  text: "#FFFFFF",
  secondary: "rgba(235,235,245,0.62)",
  tertiary: "#B1B4BC",
  /** Cobalt fills: buttons, selection, the recovery card. Text on them is `onAccent`. */
  accent: "#2747F5",
  /** Cobalt as text or an icon on a plain surface; darker in light mode so it stays readable. */
  accentInk: "#AAB8FF",
  onAccent: "#FFFFFF",
  accentDim: "rgba(139,160,255,0.16)",
  trained: "#FF6254",
  recovering: "#FF9F0A",
  almost: "#FFD60A",
  ready: "#66D69D",
  /** Icon drawn on a recovery-state colour. */
  onState: "#111318",
  chartPast: "#6E6E73",
  chartPastSelected: "#A1A1A6",
};
export type Palette = { [K in keyof typeof dark]: string };

const light: Palette = {
  bg: "#F5F5F2",
  surface: "#FFFFFF",
  surface2: "#ECEDE9",
  surface3: "#DEDFDB",
  separator: "rgba(0,0,0,0.08)",
  text: "#111318",
  secondary: "rgba(60,60,67,0.80)",
  tertiary: "#595D66",
  accent: "#2747F5",
  accentInk: "#2747F5",
  onAccent: "#FFFFFF",
  accentDim: "rgba(39,71,245,0.10)",
  trained: "#C8261B",
  recovering: "#A64B00",
  almost: "#7F6000",
  ready: "#176442",
  onState: "#FFFFFF",
  chartPast: "#8E8E93",
  chartPastSelected: "#48484A",
};
export const palettes: Record<Scheme, Palette> = { dark, light };

/**
 * The colours of the active scheme. Changed in place by `setScheme` in theme.ts, so `colors.text`
 * keeps working everywhere; screens call `useScheme()` so they re-render when it changes.
 */
export const colors: Palette = { ...light };
