import { useMemo, useState } from "react";
import { Pressable, View, type StyleProp, type ViewStyle } from "react-native";
import { Image } from "expo-image";
import { fromByteArray } from "base64-js";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  withTiming,
} from "react-native-reanimated";
import { content, muscleAt, muscleRings } from "../content";
import { muscleIds, type BodyView, type MediaAsset, type Muscle } from "../content/types";
import { colors } from "../theme";
import { bodyMapSkin } from "./bodyMapSkin";
function Mask({
  asset,
  tint,
  opacity,
}: {
  asset: MediaAsset;
  tint: string;
  opacity: number;
}) {
  const reduced = useReducedMotion();
  const style = useAnimatedStyle(() => ({
    opacity: withTiming(opacity, { duration: reduced ? 0 : 150 }),
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: "absolute", inset: 0 }, style]}
    >
      <Image
        source={content.resolve(asset)}
        tintColor={tint}
        contentFit="contain"
        style={{ width: "100%", height: "100%" }}
      />
    </Animated.View>
  );
}
// Use the same polygon rings as the tap lookup. The dark edge separates the
// turquoise contour from light skin, and a light fill lets fabric remain visible.
function selectionImage(rings: number[][], color: string) {
  const path = rings
    .filter(ring => ring.length >= 6)
    .map(ring => {
      const points: string[] = [];
      for (let i = 0; i + 1 < ring.length; i += 2) points.push(`${ring[i]},${ring[i + 1]}`);
      return `M${points.join("L")}Z`;
    })
    .join("");
  if (!path) return undefined;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000"><path d="${path}" fill="none" stroke="#10282B" stroke-opacity=".72" stroke-width="9" stroke-linejoin="round"/><path d="${path}" fill="${color}" fill-opacity=".29" fill-rule="evenodd" stroke="${color}" stroke-width="4.5" stroke-linejoin="round"/></svg>`;
  return { uri: `data:image/svg+xml;base64,${fromByteArray(Uint8Array.from(svg, char => char.charCodeAt(0)))}` };
}

/** Base render plus one tinted alpha mask per coloured muscle; taps resolve through the hit regions. */
export function BodyFigure({
  view,
  tints,
  focused,
  onPressMuscle,
  style,
  accessibilityLabel,
}: {
  view: BodyView;
  tints: Partial<Record<Muscle, string>>;
  focused?: Muscle;
  /** Called with the tapped muscle, or undefined for a tap outside every muscle. */
  onPressMuscle?: (muscle: Muscle | undefined) => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel: string;
}) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const selectedColor = focused ? tints[focused] ?? "#6BE5DB" : undefined;
  const selection = useMemo(() => {
    const rings = focused ? muscleRings(view, focused) : undefined;
    return rings && selectedColor ? selectionImage(rings, selectedColor) : undefined;
  }, [view, focused, selectedColor]);
  const figure = (
    <View pointerEvents="none" style={{ width: "100%", height: "100%" }}>
      <Image
        source={bodyMapSkin(view) ?? content.resolve(view.base)}
        contentFit="contain"
        style={{ width: "100%", height: "100%" }}
      />
      {muscleIds.map((m) => {
        const asset = view.masks[m];
        if (!asset) return null;
        const tint = tints[m];
        const isFocused = m === focused;
        return (
          <Mask
            key={m}
            asset={asset}
            tint={tint ?? colors.accentInk}
            opacity={isFocused ? (selection ? 0 : 0.46) : tint ? 0.64 : 0}
          />
        );
      })}
      {selection && (
        <Image
          key={selection.uri}
          source={selection}
          contentFit="contain"
          accessible={false}
          style={{ position: "absolute", inset: 0 }}
        />
      )}
    </View>
  );
  if (!onPressMuscle)
    return (
      <View accessible accessibilityLabel={accessibilityLabel} style={style}>
        {figure}
      </View>
    );
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityHint="Tap a muscle to select it, or outside to clear"
      onLayout={(e) => setSize(e.nativeEvent.layout)}
      onPress={(e) => {
        // contentFit="contain": map the touch into the 800×1000 render frame.
        const scale = Math.min(size.width / 800, size.height / 1000);
        if (!scale) return;
        const x = (e.nativeEvent.locationX - (size.width - 800 * scale) / 2) / scale;
        const y = (e.nativeEvent.locationY - (size.height - 1000 * scale) / 2) / scale;
        onPressMuscle(muscleAt(view, x, y));
      }}
      style={style}
    >
      {figure}
    </Pressable>
  );
}
