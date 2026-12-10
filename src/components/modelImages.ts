import type { Model } from "../content/types";

/** Generated sportswear portraits based on the Blender athletes and the original banner. */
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
