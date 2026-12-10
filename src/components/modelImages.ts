import type { Model } from "../content/types";

/** Portraits rendered from the exercise rigs by scripts/render_model_portraits.py. */
export const modelImages: Record<Model, { body: number; profile: number }> = {
  male: {
    body: require("../../assets/ui/models/male-body.png"),
    profile: require("../../assets/ui/models/male-profile.png"),
  },
  female: {
    body: require("../../assets/ui/models/female-body.png"),
    profile: require("../../assets/ui/models/female-profile.png"),
  },
};
