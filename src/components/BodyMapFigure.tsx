import { useCallback, useLayoutEffect, useRef, useState, type ComponentProps } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import { Image } from "expo-image";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import turnLayout from "../../assets/ui/body-map/turn.json";
import { BodyFigure } from "./BodyFigure";
import type { BodyMapTurn } from "./bodyMapSkin";

const { columns, rows, frameWidth, frameHeight, durationMs } = turnLayout;
const lastFrame = columns * rows - 1;

type Props = ComponentProps<typeof BodyFigure> & { side: "front" | "back"; turn?: BodyMapTurn };

export function BodyMapFigure({ side, turn, style, ...figure }: Props) {
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(false);
  const [turning, setTurning] = useState(false);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const previousSide = useRef(side);
  const turnId = useRef(0);
  const progress = useSharedValue(side === "front" ? 0 : 1);
  const trimTop = turn?.trimTop ?? 0;
  const visibleHeight = frameHeight - trimTop - (turn?.trimBottom ?? 0);
  const scale = Math.min(size.width / frameWidth, size.height / visibleHeight);
  const width = frameWidth * scale;
  const height = frameHeight * scale;
  const showTurn = turn !== undefined && !reduced && scale > 0;
  // Place the complete render behind the cropped viewport. Its image, masks and
  // hit polygons keep sharing the original coordinates, including during a turn.
  const canvas: ViewStyle = turn && scale > 0 ? {
    position: "absolute",
    left: 0,
    right: 0,
    top: (size.height - visibleHeight * scale) / 2 - trimTop * scale,
    height,
  } : StyleSheet.absoluteFill;

  const finishTurn = useCallback((id: number) => {
    if (id === turnId.current) setTurning(false);
  }, []);

  useLayoutEffect(() => {
    if (side === previousSide.current) return;
    previousSide.current = side;
    const id = ++turnId.current;
    const target = side === "front" ? 0 : 1;
    if (!showTurn || !ready) {
      cancelAnimation(progress);
      progress.value = target;
      setTurning(false);
      return;
    }
    setTurning(true);
    // Timing continues from the current frame if the user changes sides mid-turn.
    progress.value = withTiming(target, { duration: durationMs, easing: Easing.inOut(Easing.quad) }, (finished) => {
      if (finished) scheduleOnRN(finishTurn, id);
    });
  }, [side, showTurn, ready, progress, finishTurn]);

  const frameStyle = useAnimatedStyle(() => {
    const frame = Math.min(lastFrame, Math.round(progress.value * lastFrame));
    return {
      transform: [
        { translateX: -(frame % columns) * width },
        { translateY: -Math.floor(frame / columns) * height },
      ],
    };
  });

  return (
    <View style={[style, styles.viewport]} onLayout={(event) => setSize(event.nativeEvent.layout)}>
      <View
        pointerEvents={turning ? "none" : "auto"}
        accessibilityElementsHidden={turning}
        importantForAccessibility={turning ? "no-hide-descendants" : "auto"}
        style={[canvas, turning && styles.hidden]}
      >
        <BodyFigure key={side} {...figure} style={StyleSheet.absoluteFill} />
      </View>
      {showTurn && (
        <View pointerEvents="none" style={[canvas, styles.center, !turning && styles.hidden]}>
          <View style={{ overflow: "hidden", width, height }}>
            <Animated.View style={[{ width: width * columns, height: height * rows }, frameStyle]}>
              <Image
                accessible={false}
                source={turn.source}
                style={StyleSheet.absoluteFill}
                contentFit="fill"
                onDisplay={() => setReady(true)}
              />
            </Animated.View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  viewport: { overflow: "hidden" },
  hidden: { opacity: 0 },
  center: { alignItems: "center", justifyContent: "center" },
});
