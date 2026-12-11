const { withXcodeProject } = require("expo/config-plugins");

// Expo writes Info.plist from app.json. Sync the main target's build settings too.
module.exports = function withReleaseVersion(config) {
  return withXcodeProject(config, (config) => {
    const { bundleIdentifier, buildNumber } = config.ios;
    for (const { buildSettings } of Object.values(config.modResults.pbxXCBuildConfigurationSection())) {
      if (buildSettings?.PRODUCT_BUNDLE_IDENTIFIER?.replace(/^"|"$/g, "") !== bundleIdentifier) continue;
      buildSettings.MARKETING_VERSION = config.version;
      buildSettings.CURRENT_PROJECT_VERSION = buildNumber;
    }
    return config;
  });
};
