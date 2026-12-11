import { useState } from "react";
import { Pressable, View, type StyleProp, type ViewStyle } from "react-native";
import { Image } from "expo-image";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  withTiming,
} from "react-native-reanimated";
import { content, muscleAt } from "../content";
import { muscleIds, type BodyView, type MediaSource, type Muscle } from "../content/types";
import { colors } from "../theme";
import { bodyMapSkin } from "./bodyMapSkin";
import { bodyMapTints } from "./bodyMapTints";

function Mask({
  source,
  tint,
  opacity,
}: {
  source: MediaSource;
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
        source={source}
        tintColor={tint}
        contentFit="contain"
        style={{ width: "100%", height: "100%" }}
      />
    </Animated.View>
  );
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
  /** Called with the tapped muscle, or undefined when no muscle is nearby. */
  onPressMuscle?: (muscle: Muscle | undefined) => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel: string;
}) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const skin = bodyMapSkin(view);
  const layers = focused
    ? [...muscleIds.filter((muscle) => muscle !== focused), focused]
    : muscleIds;
  const backgroundOpacity = focused ? 0.22 : onPressMuscle ? 0.52 : 0.64;
  const figure = (
    <View pointerEvents="none" style={{ width: "100%", height: "100%" }}>
      <Image
        source={skin ?? content.resolve(view.base)}
        contentFit="contain"
        style={{ width: "100%", height: "100%" }}
      />
      {layers.map((m) => {
        const asset = view.masks[m];
        if (!asset) return null;
        // An alternate mask is aligned to the local render and exact anatomy mask.
        const source = (skin !== undefined ? bodyMapTints[asset.sha256] : undefined)
          ?? content.resolve(asset);
        const tint = tints[m];
        const isFocused = m === focused;
        return (
          <Mask
            key={m}
            source={source}
            tint={tint ?? colors.accentVivid}
            opacity={isFocused ? 0.62 : tint ? backgroundOpacity : 0}
          />
        );
      })}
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
      accessibilityHint="Tap on or near a muscle to select it. Tap away from the figure to clear."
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
