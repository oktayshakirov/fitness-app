/** @type {import('@bacons/apple-targets').Config} */
module.exports = {
  type: "widget",
  icon: "../../assets/brand/icon.png",
  deploymentTarget: "16.4",
  colors: {
    $accent: "#2747F5",
    $widgetBackground: "#16181D",
  },
  entitlements: {
    "com.apple.security.application-groups": ["group.com.shadev.musclepal"],
  },
};
