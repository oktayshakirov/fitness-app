const fs = require("node:fs/promises");
const path = require("node:path");
const { AndroidConfig, IOSConfig, withAndroidManifest, withDangerousMod, withXcodeProject } = require("expo/config-plugins");
const { generateImageAsync } = require("@expo/image-utils");
const accents = Object.keys(require("../src/accent-colors.json"));
const alternateAccents = accents.filter((accent) => accent !== "turquoise");
const source = "assets/brand/accent-icons";
const iosName = (accent) => `Accent-${accent}`;
const aliasPrefix = ".AccentLauncher_";
const androidName = (accent) => `ic_launcher_${accent.toLowerCase()}`;

function withAppleIcons(config) {
  config = withXcodeProject(config, (config) => {
    for (const { buildSettings } of Object.values(config.modResults.pbxXCBuildConfigurationSection())) {
      if (buildSettings?.PRODUCT_BUNDLE_IDENTIFIER?.replace(/^"|"$/g, "") === config.ios.bundleIdentifier) {
        buildSettings.ASSETCATALOG_COMPILER_ALTERNATE_APPICON_NAMES = JSON.stringify(alternateAccents.map(iosName).join(" "));
      }
    }
    return config;
  });
  return withDangerousMod(config, ["ios", async (config) => {
    const { projectRoot } = config.modRequest;
    const catalog = path.join(IOSConfig.Paths.getSourceRoot(projectRoot), "Images.xcassets");
    const contents = {
      images: [{ filename: "Icon.png", idiom: "universal", platform: "ios", size: "1024x1024" }],
      info: { author: "expo", version: 1 },
    };
    for (const accent of alternateAccents) {
      const directory = path.join(catalog, `${iosName(accent)}.appiconset`);
      await fs.mkdir(directory, { recursive: true });
      await fs.copyFile(path.join(projectRoot, source, `${accent}.png`), path.join(directory, "Icon.png"));
      await fs.writeFile(path.join(directory, "Contents.json"), JSON.stringify(contents, null, 2));
    }
    return config;
  }]);
}

function withAndroidIcons(config) {
  config = withAndroidManifest(config, (config) => {
    const manifest = config.modResults;
    const activity = AndroidConfig.Manifest.getMainActivityOrThrow(manifest);
    const application = AndroidConfig.Manifest.getMainApplicationOrThrow(manifest);
    const launcher = {
      action: [{ $: { "android:name": "android.intent.action.MAIN" } }],
      category: [{ $: { "android:name": "android.intent.category.LAUNCHER" } }],
    };
    // Leave the actual activity enabled for app links and notifications.
    activity["intent-filter"] = activity["intent-filter"]?.filter((filter) =>
      !filter.category?.some(({ $ }) => $["android:name"] === "android.intent.category.LAUNCHER"),
    );
    const otherAliases = (application["activity-alias"] ?? []).filter(({ $ }) =>
      !$["android:name"].startsWith(aliasPrefix),
    );
    application["activity-alias"] = [...otherAliases, ...accents.map((accent) => ({
      $: {
        "android:name": `${aliasPrefix}${accent}`,
        "android:targetActivity": activity.$["android:name"],
        "android:label": "@string/app_name",
        "android:icon": `@mipmap/${accent === "turquoise" ? "ic_launcher" : androidName(accent)}`,
        "android:exported": "true",
        "android:enabled": String(accent === "turquoise"),
      },
      "intent-filter": [launcher],
    }))];
    return config;
  });
  return withDangerousMod(config, ["android", async (config) => {
    const { projectRoot, platformProjectRoot } = config.modRequest;
    const resources = path.join(platformProjectRoot, "app/src/main/res");
    const legacy = path.join(resources, "mipmap-xxxhdpi");
    const adaptive = path.join(resources, "mipmap-anydpi-v26");
    await fs.mkdir(legacy, { recursive: true });
    await fs.mkdir(adaptive, { recursive: true });
    for (const accent of alternateAccents) {
      const name = androidName(accent);
      const { source: icon } = await generateImageAsync({ projectRoot, cacheType: "accent-icons" }, {
        src: path.join(projectRoot, source, `${accent}.png`),
        width: 192, height: 192, resizeMode: "contain",
      });
      await fs.writeFile(path.join(legacy, `${name}.png`), icon);
      await fs.copyFile(path.join(projectRoot, source, `${accent}-foreground.png`), path.join(legacy, `${name}_foreground.png`));
      await fs.writeFile(path.join(adaptive, `${name}.xml`), `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/iconBackground" />
    <foreground android:drawable="@mipmap/${name}_foreground" />
    <monochrome android:drawable="@mipmap/ic_launcher_monochrome" />
</adaptive-icon>
`);
    }
    return config;
  }]);
}

module.exports = (config) => withAndroidIcons(withAppleIcons(config));
