/** Colour tokens for both schemes. No React Native imports, so node tests can read them. */
import { accentStyle, defaultAccent, type Accent } from "./accents";

export type Scheme = "dark" | "light";

const dark = {
  bg: "#16181D",
  surface: "#232426",
  surface2: "#292C32",
  surface3: "#34373E",
  separator: "rgba(255,255,255,0.08)",
  text: "#F5F1EA",
  secondary: "rgba(235,235,245,0.62)",
  tertiary: "#B1B4BC",
  trained: "#FF6254",
  recovering: "#FF9F0A",
  almost: "#FFD60A",
  ready: "#66D69D",
  /** Icon drawn on a recovery-state colour. */
  onState: "#111318",
  chartPast: "#6E6E73",
  chartPastSelected: "#A1A1A6",
};


const light: typeof dark = {
  bg: "#F5F5F2",
  surface: "#FFFFFF",
  surface2: "#ECEDE9",
  surface3: "#DEDFDB",
  separator: "rgba(0,0,0,0.08)",
  text: "#111318",
  secondary: "rgba(60,60,67,0.80)",
  tertiary: "#595D66",
  trained: "#C8261B",
  recovering: "#A64B00",
  almost: "#7F6000",
  ready: "#176442",
  onState: "#FFFFFF",
  chartPast: "#8E8E93",
  chartPastSelected: "#48484A",
};
const bases = { dark, light };
export function paletteFor(scheme: Scheme, accent: Accent = defaultAccent) {
  return { ...bases[scheme], ...accentStyle(accent, scheme) };
}
export type Palette = ReturnType<typeof paletteFor>;
export const palettes: Record<Scheme, Palette> = { dark: paletteFor("dark"), light: paletteFor("light") };

/** Active tokens. Values change together when the app theme changes. */
export const colors: Palette = { ...palettes.dark };
