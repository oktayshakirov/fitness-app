import { useSyncExternalStore } from "react";
import { StyleSheet } from "react-native";

import { defaultAccent, type Accent } from "./accents";
import { colors, paletteFor, palettes, type Palette, type Scheme } from "./palettes";

export { colors, palettes, type Palette, type Scheme };

let current: { scheme: Scheme; accent: Accent } = { scheme: "dark", accent: defaultAccent };
const listeners = new Set<() => void>();

/** Switches the palette before rendering. Notify mounted screens after commit. */
export function setTheme(scheme: Scheme, accent: Accent) {
  if (scheme === current.scheme && accent === current.accent) return;
  current = { scheme, accent };
  Object.assign(colors, paletteFor(scheme, accent));
}
export function notifyTheme() {
  listeners.forEach((l) => l());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export function useTheme() {
  return useSyncExternalStore(subscribe, () => current);
}
export function useScheme() {
  return useTheme().scheme;
}

type Styles = Parameters<typeof StyleSheet.create>[0];
/** StyleSheet.create for styles that use `colors`: built once per theme, read through a proxy. */
export function themed<S extends Styles>(make: () => S & Styles): Readonly<S> {
  const sheets: Record<string, Readonly<S>> = {};
  return new Proxy({} as Readonly<S>, {
    get(_, key) {
      const keyForTheme = `${current.scheme}:${current.accent}`;
      const sheet = (sheets[keyForTheme] ??= StyleSheet.create(make()));
      return sheet[key as keyof S];
    },
  });
}
export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;
export const radius = { chip: 22, card: 24, media: 24, pill: 30 } as const;
/** Poppins is loaded at startup; each weight is its own family. */
export const fonts = {
  "400": "Poppins_400Regular",
  "500": "Poppins_500Medium",
  "600": "Poppins_600SemiBold",
  "700": "Poppins_700Bold",
} as const;
export const type = {
  large: { fontSize: 30, fontWeight: "600" as const, lineHeight: 38 },
  title: { fontSize: 20, fontWeight: "600" as const, lineHeight: 28 },
  headline: { fontSize: 16, fontWeight: "500" as const, lineHeight: 22 },
  body: { fontSize: 16, fontWeight: "400" as const, lineHeight: 22 },
  subhead: { fontSize: 14, fontWeight: "400" as const, lineHeight: 20 },
  footnote: { fontSize: 13, fontWeight: "400" as const, lineHeight: 18 },
  caption: { fontSize: 12, fontWeight: "500" as const, lineHeight: 16 },
};
/** Widest a screen's content gets (iPad); wider windows centre it. */
export const contentWidth = 720;
/** Bottom space screens leave for the floating tab bar. */
export const tabBarSpace = 110;
