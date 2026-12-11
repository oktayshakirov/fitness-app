import type { Scheme } from "./palettes";

export const accentChoices = {
  turquoise: { title: "Turquoise", dark: "#6BE5DB", light: "#006D69" },
  lime: { title: "Lime", dark: "#C8FA3C", light: "#496200" },
  red: { title: "Red", dark: "#FF767D", light: "#A82037" },
  yellow: { title: "Yellow", dark: "#FFDA53", light: "#765900" },
  orange: { title: "Orange", dark: "#FFA05C", light: "#963D0B" },
  purple: { title: "Purple", dark: "#C5A3FF", light: "#6340AA" },
  pink: { title: "Pink", dark: "#FF8DCA", light: "#983467" },
  iceBlue: { title: "Ice Blue", dark: "#8CC9FF", light: "#285B99" },
} as const;

export type Accent = keyof typeof accentChoices;
export const defaultAccent: Accent = "turquoise";
export const accentIds = Object.keys(accentChoices) as Accent[];
export function isAccent(value: unknown): value is Accent {
  return typeof value === "string" && Object.hasOwn(accentChoices, value);
}

function rgb(hex: string) {
  return [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16));
}
function rgba(hex: string, alpha: number) {
  return `rgba(${rgb(hex).join(",")},${alpha})`;
}
function mix(hex: string, toward: string, amount: number) {
  const end = rgb(toward);
  return `#${rgb(hex).map((channel, i) =>
    Math.round(channel + (end[i]! - channel) * amount).toString(16).padStart(2, "0"),
  ).join("")}`;
}

function makeAccent(accent: Accent, scheme: Scheme) {
  const dark = scheme === "dark";
  const turquoise = accent === defaultAccent;
  const fill = accentChoices[accent][scheme];
  const vivid = accentChoices[accent].dark;
  const brightInk = turquoise ? "#90F0E7" : mix(vivid, "#FFFFFF", .24);
  const ink = dark ? brightInk : fill;
  // Keep the current turquoise glass, and give the other hues the same reflected edge.
  const glassStops = turquoise
    ? dark ? ["#B8FCFA", "#82EDE6", "#63DBD4", "#6EE9E1"] : ["#137873", "#08706C", "#005B58", "#066763"]
    : dark ? [mix(fill, "#FFFFFF", .54), mix(fill, "#FFFFFF", .2), mix(fill, "#000000", .07), fill]
      : [mix(fill, "#FFFFFF", .055), fill, mix(fill, "#000000", .16), mix(fill, "#000000", .04)];
  const [shine, upper, depth, end] = glassStops;
  return {
    accent: fill,
    accentInk: ink,
    onAccent: dark ? turquoise ? "#10282B" : "#111318" : "#FFFFFF",
    accentDim: rgba(fill, dark ? .16 : .10),
    accentVivid: vivid,
    accentBrightInk: brightInk,
    glassStops,
    glassGradient: `linear-gradient(165deg, ${shine} 0%, ${upper} ${dark ? 29 : 37}%, ${depth} ${dark ? 54 : 72}%, ${end} 100%)`,
    glassRim: turquoise
      ? dark ? "rgba(228,255,255,0.65)" : "rgba(150,243,235,0.54)"
      : rgba(mix(vivid, "#FFFFFF", .56), dark ? .68 : .54),
    glassShadow: turquoise ? dark ? "#49BDB6" : "#004C48" : mix(fill, "#000000", dark ? .23 : .30),
    tabGlass: dark ? rgba(mix("#16181D", vivid, .12), .56) : "rgba(255,255,255,0.72)",
    tabRim: rgba(ink, dark ? .24 : .18),
  };
}

const styles = Object.fromEntries(accentIds.map((accent) => [accent, {
  dark: makeAccent(accent, "dark"),
  light: makeAccent(accent, "light"),
}])) as Record<Accent, Record<Scheme, ReturnType<typeof makeAccent>>>;

export function accentStyle(accent: Accent, scheme: Scheme) {
  return styles[accent][scheme];
}
