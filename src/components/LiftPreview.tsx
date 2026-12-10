import { useState } from "react";
import { View } from "react-native";
import { mediaFor, viewOrder } from "../content";
import type { CameraView, Exercise, Model } from "../content/types";
import { AnglePicker } from "./AnglePicker";
import { ExerciseVideo } from "./ExerciseVideo";

export function LiftPreview({ exercise, model }: { exercise: Exercise; model: Model }) {
  const [angle, setAngle] = useState<CameraView>("threeq");
  const views = mediaFor(exercise, model).views;
  const selected = views[angle] ? angle : viewOrder.find(view => views[view])!;
  return (
    <View style={{ gap: 8 }}>
      <ExerciseVideo media={views[selected]!} visible compact title={exercise.name} />
      <AnglePicker media={views} value={selected} onChange={setAngle} />
    </View>
  );
}
