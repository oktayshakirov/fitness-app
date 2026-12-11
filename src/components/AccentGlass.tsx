import { StyleSheet, View } from "react-native";
import { accentStyle, type Accent } from "../accents";
import { useTheme, type Scheme } from "../theme";

/** A bevel and reflected light over the accent fill. Optional overrides preview a swatch. */
export function AccentGlass({ accent, scheme }: { accent?: Accent; scheme?: Scheme } = {}) {
  const theme = useTheme();
  const glass = accentStyle(accent ?? theme.accent, scheme ?? theme.scheme);
  return (
    <View pointerEvents="none" style={[
      StyleSheet.absoluteFill,
      {
        borderRadius: 999,
        borderWidth: 1,
        backgroundColor: glass.accent,
        borderColor: glass.glassRim,
        borderBottomColor: glass.glassShadow,
        experimental_backgroundImage: glass.glassGradient,
      },
    ]} />
  );
}
