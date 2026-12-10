import { useState } from "react";
import { View } from "react-native";
import { Image } from "expo-image";
import { content, mediaBackground, mediaFor, viewOrder } from "../content";
import type { CameraView, Exercise, Model } from "../content/types";
import { AnglePicker } from "./AnglePicker";
import { ExerciseVideo } from "./ExerciseVideo";

export function LiftPreview({
  exercise,
  model,
  live,
  angle: controlled,
  onAngle,
}: {
  exercise: Exercise;
  model: Model;
  live?: boolean;
  angle?: CameraView;
  onAngle?: (angle: CameraView) => void;
}) {
  const [local, setAngle] = useState<CameraView>("threeq");
  const views = mediaFor(exercise, model).views;
  const angle = controlled ?? local;
  const selected = views[angle] ? angle : viewOrder.find((v) => views[v])!;
  const media = views[selected]!;
  return (
    <View style={{ gap: 8 }}>
      {live ? (
        <ExerciseVideo media={media} visible compact title={exercise.name} />
      ) : (
        <Image
          source={content.resolve(media.poster)}
          contentFit="contain"
          style={{
            width: "100%",
            aspectRatio: 1.65,
            backgroundColor: mediaBackground,
            borderRadius: 16,
          }}
        />
      )}
      <AnglePicker
        media={views}
        value={selected}
        onChange={(v) => {
          setAngle(v);
          onAngle?.(v);
        }}
      />
    </View>
  );
}
