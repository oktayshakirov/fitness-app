import { useState } from "react";
import { Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import { Image } from "expo-image";
import type { Model } from "../content/types";
import { colors } from "../theme";
import { Text } from "./Text";

const angles = ["threeq", "side", "front"] as const;
export type StudyAngle = (typeof angles)[number];
const names = { threeq: "Three-quarter", side: "Side", front: "Front" };
const frames = {
  male: {
    threeq: require("../../assets/brand/studio/views/male-threeq.png"),
    side: require("../../assets/brand/studio/views/male-side.png"),
    front: require("../../assets/brand/studio/views/male-front.png"),
  },
  female: {
    threeq: require("../../assets/brand/studio/views/female-threeq.png"),
    side: require("../../assets/brand/studio/views/female-side.png"),
    front: require("../../assets/brand/studio/views/female-front.png"),
  },
};

function Stage({ model, angle, large }: { model: Model; angle: StudyAngle; large?: boolean }) {
  return (
    <View style={styles.stage}>
      <Image accessible={false} contentFit="fill" style={StyleSheet.absoluteFill}
        source={large ? require("../../assets/brand/studio/warm-stage.png") : require("../../assets/brand/studio/cool-stage.png")} />
      <Image accessible={false} source={frames[model][angle]} contentFit="contain" style={styles.figure} />
    </View>
  );
}

/** All cameras show the same moment of the rep. The smaller views swap into the main frame. */
export function SquatStudy({ model, onAngleChange }: { model: Model; onAngleChange?: (angle: StudyAngle) => void }) {
  const { width } = useWindowDimensions();
  const [selected, setSelected] = useState<StudyAngle>("threeq");
  return (
    <View style={[styles.board, { borderColor: colors.separator, minHeight: Math.min(325, Math.max(220, width * 0.6)) }]}>
      <View style={styles.main}>
        <Stage model={model} angle={selected} large />
        <Text style={styles.caption}>{names[selected]} view</Text>
      </View>
      <View style={styles.strip}>
        {angles.filter((angle) => angle !== selected).map((angle) => (
          <Pressable key={angle} accessibilityRole="button" accessibilityLabel={`Enlarge ${names[angle].toLowerCase()} view`}
            style={styles.frame} onPress={() => { setSelected(angle); onAngleChange?.(angle); }}>
            <Stage model={model} angle={angle} />
            <Text style={styles.caption}>{names[angle]}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  board: { flexDirection: "row", backgroundColor: "#252727", borderWidth: 1, borderRadius: 16, overflow: "hidden", padding: 5, gap: 5 },
  main: { flex: 2, minWidth: 0 },
  strip: { flex: 1, gap: 4, minWidth: 0 },
  frame: { flex: 1, minHeight: 48 },
  stage: { flex: 1, minHeight: 52, borderRadius: 5, overflow: "hidden" },
  figure: { position: "absolute", left: "6%", right: "6%", top: "10%", bottom: "15%" },
  caption: { color: "#EBE7DF", fontSize: 11, lineHeight: 16, paddingHorizontal: 5, paddingVertical: 3, fontWeight: "500" },
});
