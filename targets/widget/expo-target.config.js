/** @type {import('@bacons/apple-targets').Config} */
module.exports = {
  type: "widget",
  displayName: "Muscle Pal",
  icon: "../../assets/brand/icon.png",
  deploymentTarget: "16.4",
  colors: {
    $accent: "#006D69",
    $widgetBackground: "#16181D",
  },
  entitlements: {
    "com.apple.security.application-groups": ["group.com.shadev.musclepal"],
  },
};
