import type { BodyView } from "../content/types";

// Apply these materials only to the exact camera frame and touch map they were rendered for.
const skins: Record<string, { hits: string; image: number }> = {
  "7d349f6995e168d4ed74cf8407424cce03f35011c117ddd538736ab3f2dfb071": {
    hits: "0d2b926ed3fca3ff54d560f83274369fb9daac7b8f9c01b276c13e167202cc09",
    image: require("../../assets/ui/body-map/male-front.webp"),
  },
  "1ef069f22c7a8bd7311cd730c3968add8e6e4d70741daa1e06ae45f3afc82ac0": {
    hits: "26d8bba38ffe10c71c15e697a076eb7def53b7830f35bb3a9dca9dac45ca2b1e",
    image: require("../../assets/ui/body-map/male-back.webp"),
  },
  "ab920d1376576f31a789bb2db0d4170f13f82eab03ea478893dabfcdf0f22d6b": {
    hits: "acb9e43ba62fe6c713d4574ba35b6634adb757726a7e7033e93d86e9eccbb142",
    image: require("../../assets/ui/body-map/female-front.webp"),
  },
  "cee88296e6bd28a06c2b6139b79478757d174255c7036be8184edf9b981dff62": {
    hits: "52d8b9b6d6d806a200d095e085571d843e919b27cc6849bc399176ac3cb89000",
    image: require("../../assets/ui/body-map/female-back.webp"),
  },
};

export function bodyMapSkin({ base, hitRegions }: BodyView): number | undefined {
  const skin = skins[base.sha256];
  return skin?.hits === hitRegions.sha256 ? skin.image : undefined;
}
