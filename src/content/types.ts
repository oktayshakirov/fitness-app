export const muscleIds = [
  "chest",
  "shoulders",
  "biceps",
  "triceps",
  "forearms",
  "abs",
  "quadriceps",
  "hamstrings",
  "glutes",
  "calves",
  "lats",
  "traps",
  "middle_back",
  "lower_back",
  "adductors",
  "abductors",
  "neck",
] as const;
export type Muscle = (typeof muscleIds)[number];
export type Model = "male" | "female";
export type CameraView =
  | "front"
  | "side"
  | "threeq"
  | "back"
  | "foot"
  | "rear"
  | "top";
export const equipmentCategories = [
  "barbell",
  "dumbbell",
  "kettlebell",
  "cable",
  "machine",
  "bench",
  "bodyweight",
  "band",
] as const;
export type EquipmentCategory = (typeof equipmentCategories)[number];
/** Serialized media references are independent of Metro and hosting. */
export interface MediaAsset {
  path: string;
  width: number;
  height: number;
  bytes: number;
  sha256: string;
}
export interface ExerciseView {
  video: MediaAsset;
  poster: MediaAsset;
}
export interface Exercise {
  id: string;
  name: string;
  primary: Muscle[];
  secondary: Muscle[];
  equipment: string[];
  steps: string[];
  cues: string[];
  /** Start of each cue as a fraction of a rendered repetition. */
  cueTimes?: number[];
  mistakes: string[];
  breathing: string;
  source: string;
  media: Partial<Record<Model, Partial<Record<CameraView, ExerciseView>>>>;
}
export interface BodyView {
  base: MediaAsset;
  masks: Partial<Record<Muscle, MediaAsset>>;
  hitRegions: MediaAsset;
}
export interface ContentRelease {
  schemaVersion: 1;
  minAppSchema: number;
  contentVersion: string;
  exercises: Exercise[];
  bodymap: Partial<Record<Model, Partial<Record<"front" | "back", BodyView>>>>;
  heroes: Partial<Record<Model, MediaAsset>>;
  attribution: string;
  /** Optional since 2026-10-31: chip icon plus the catalog equipment ids it filters. */
  equipmentIcons?: Partial<
    Record<EquipmentCategory, { icon: MediaAsset; equipment: string[] }>
  >;
}
export type MediaSource = number | { uri: string };
export interface ContentRepository {
  release: ContentRelease;
  resolve: (asset: MediaAsset) => MediaSource;
}
