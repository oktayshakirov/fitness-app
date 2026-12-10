/** @type {import('@bacons/apple-targets').Config} */
module.exports = {
  type: "watch",
  name: "MusclePalWatch",
  displayName: "Muscle Pal",
  icon: "../../assets/brand/watch-icon.png",
  deploymentTarget: "10.0",
  colors: {
    $accent: "#90F0E7",
  },
  entitlements: {
    "com.apple.security.application-groups": ["group.com.shadev.musclepal"],
  },
};
