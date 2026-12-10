import { StyleSheet, View } from "react-native";
import { useScheme } from "../theme";

/** A bevel and reflected light over the turquoise fill. */
export function AccentGlass() {
  const dark = useScheme() === "dark";
  return (
    <View pointerEvents="none" style={[
      StyleSheet.absoluteFill,
      {
        borderRadius: 999,
        borderWidth: 1,
        borderColor: dark ? "rgba(228,255,255,0.65)" : "rgba(150,243,235,0.54)",
        borderBottomColor: dark ? "#49BDB6" : "#004C48",
        experimental_backgroundImage: dark
          ? "linear-gradient(165deg, #B8FCFA 0%, #82EDE6 29%, #63DBD4 54%, #6EE9E1 100%)"
          : "linear-gradient(165deg, #137873 0%, #08706C 37%, #005B58 72%, #066763 100%)",
      },
    ]} />
  );
}
