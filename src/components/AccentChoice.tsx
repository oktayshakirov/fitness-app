import { View } from "react-native";
import * as Haptics from "expo-haptics";
import { Image, type ImageSource } from "expo-image";
import { accentChoices, accentIds, accentStyle, type Accent } from "../accents";
import { colors, useScheme } from "../theme";
import { AccentGlass } from "./AccentGlass";
import { Icon } from "./Icon";
import { PressableScale } from "./motion";
import { Text } from "./Text";
import { s } from "./ui";

const iconPreviews = {
  turquoise: require("../../assets/brand/icon.png"),
  lime: require("../../assets/brand/accent-icons/lime.png"),
  red: require("../../assets/brand/accent-icons/red.png"),
  yellow: require("../../assets/brand/accent-icons/yellow.png"),
  orange: require("../../assets/brand/accent-icons/orange.png"),
  purple: require("../../assets/brand/accent-icons/purple.png"),
  pink: require("../../assets/brand/accent-icons/pink.png"),
  iceBlue: require("../../assets/brand/accent-icons/iceBlue.png"),
} satisfies Record<Accent, ImageSource>;

export function AccentChoice({ value, onChange }: { value: Accent; onChange: (accent: Accent) => void }) {
  const scheme = useScheme();
  return (
    <View style={{ gap: 10 }}>
      <Text style={s.headline}>Accent color</Text>
      <View accessibilityRole="radiogroup" style={{ flexDirection: "row", flexWrap: "wrap", rowGap: 8 }}>
        {accentIds.map((accent) => {
          const checked = accent === value;
          return (
            <PressableScale
              key={accent}
              accessibilityLabel={accentChoices[accent].title}
              accessibilityRole="radio"
              accessibilityState={{ checked }}
              onPress={() => {
                if (checked) return;
                void Haptics.selectionAsync();
                onChange(accent);
              }}
              style={{ width: "25%", alignItems: "center", gap: 4, padding: 2 }}
            >
              <View style={{
                width: 48, height: 48, borderRadius: 24, borderWidth: 2,
                borderColor: checked ? colors.accentInk : "transparent",
                padding: 3,
              }}>
                <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                  <AccentGlass accent={accent} scheme={scheme} />
                  {checked && <Icon name="checkmark" size={19} color={accentStyle(accent, scheme).onAccent} />}
                </View>
              </View>
              <Text style={[s.caption, { color: checked ? colors.text : colors.secondary, textAlign: "center" }]}>
                {accentChoices[accent].title}
              </Text>
            </PressableScale>
          );
        })}
      </View>
      <View
        accessible
        accessibilityLabel={`App icon preview, ${accentChoices[value].title}`}
        style={[s.row, { gap: 12, padding: 8, borderRadius: 16, backgroundColor: colors.surface2 }]}
      >
        <Image
          source={iconPreviews[value]}
          accessible={false}
          style={{ width: 52, height: 52, borderRadius: 12 }}
        />
        <View style={{ flex: 1 }}>
          <Text style={s.subhead}>App icon</Text>
          <Text style={s.caption}>{accentChoices[value].title}</Text>
        </View>
      </View>
    </View>
  );
}
