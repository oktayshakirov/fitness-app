# Muscle Pal review handoff

## Phase 6 — Build 6 and final Home layout

Home opens with exercise search and logging. Search by exercise name to view the offline form guide or open the set editor. A query like `bench press, 3 × 8 at 60 kg` finds matching exercises and fills the sets for review before saving. One card shows the current streak and Mon–Sun training days and opens History. Empty Routines shows a single create action. The interactive body map is under Muscle readiness. [Updated App Review notes](docs/STORE.md#app-review-notes-draft)

The approved dumbbell launcher icons, portraits and banner are used for release. The transparent logo now comes from the same dumbbell-grip artwork. The onboarding summary presents Correct form, One-tap logging, Private by default and Recovery estimates, in that order.

The native iOS simulator build and unsigned Xcode device archive both report 1.3.0 (6) in the phone app, widget, Watch app and complication. All 250 packaged exercise videos in both builds matched their approved SHA-256 hashes. TypeScript and all 97 automated code tests passed, including contrast. [Onboarding summary](docs/reviews/phase6/onboarding-summary.png)

The Apple Muscle readiness cards were refreshed from the native build 6 on iPhone 17 Pro Max and iPad Pro 13-inch. The two updated upload PNGs passed RGB and exact-dimension checks, and both contact sheets were regenerated. [iPhone before](docs/reviews/phase6/iphone-before.png) · [iPhone after](docs/reviews/phase6/iphone-after.png) · [iPad before](docs/reviews/phase6/ipad-before.png) · [iPad after](docs/reviews/phase6/ipad-after.png)

All 17 Maestro flows passed across the iOS simulator and Android release emulator. The initial iOS suite used the current release JavaScript in the existing native test app. The readiness captures and targeted iOS reruns used the rebuilt native build 6. The remote-content flow used the local v0.4.1 fixture. The Android backup flows used the synthetic JSON backup. The Android Undo rerun temporarily enabled Reduce Motion on the QA emulator to keep automation delays within the toast window, then restored the original setting.

## Phase 5 — Apple store draft and review media

The new 1.3.0 listing leads with the Blender form coach. The 6.9-inch iPhone and 13-inch iPad sets each have eight screenshots, followed by a separate 46 mm Watch screenshot. The app preview shows camera changes, synchronized views, half speed, written guidance and saving a set. The App Review attachment shows the approved male and female squat renders in the local pipeline review page alongside the release app.

- [App Store draft and reviewer notes](docs/STORE.md) · [Upload guide](assets/screenshots/Upload-guide.md)
- [iPhone contact sheet](assets/screenshots/Preview.png) · [iPad contact sheet](assets/screenshots/Preview-iPad.png) · [Watch screenshot](assets/screenshots/Apple/Apple-Watch/01-recovery-and-streak.png)
- [App Preview](assets/screenshots/Apple/App-Preview/iphone-preview.mp4) · [App Review attachment](assets/screenshots/Apple/App-Review/pipeline-and-app.mp4)
- [Support page draft](docs/store-site/support/muscle-pal.html) · [How Muscle Pal is made draft](docs/store-site/muscle-pal/how-it-is-made.html)

TypeScript and all 94 tests passed, including accent contrast. The store captures were checked on the current release with fresh demo data. The simulator’s saved entries confirmed the workout at the end of the preview. The Apple media was checked for dimensions, color format, duration and playback. The marketing and support HTML links work in the local drafts.

### Before submission

- Review the copy and media. Publish the dedicated support and pipeline pages on the portfolio and verify their URLs.
- Apply `#6BE5DB` in RevenueCat for the dark paywall accent, with `#10282B` text. If publishing a light variant, use `#006D69` with white text.
- Set the App Store Connect version record to **1.3.0**, attach **build 6**, and upload the numbered artwork for each size. Put the app preview in the iPhone media slot and the side-by-side walkthrough in the App Review information attachment.

## Phase 4 — Binary and project hygiene

The release candidate is **1.3.0** on `ios-distinct`. Set the App Store Connect version record to
**1.3.0** and attach **iOS build 6** after upload. The Android phone uses code **7** and the Wear OS
companion uses code **1000007**. The versions are explicit in `app.json` and the generated native
projects. `withReleaseVersion` keeps the Xcode app target in sync with its Info.plist on future
prebuilds. EAS uses the local version values.

The phone and Watch app display **Muscle Pal**. The phone widgets, Apple Watch complication and
Wear surfaces use **Muscle Pal Recovery**. The prior approved UI is recorded in `1d4f3e6`. It includes
the soft muscle highlights, animated body map, synced comparison and eight glass accents. The
onboarding and Profile retain the owner-approved generated portraits. Exercise and body-map media
come from the Blender pipeline.

Removed the superseded still-camera component, its stills, the unused model placeholders and two
unused splash variants. Removed Prettier and redundant direct Expo dependencies. Expo Router still
provides `expo-glass-effect` and `expo-status-bar`. The iOS and Android production asset maps contain
respectively 719 and 723 asset entries, with **250 camera loops for 45 exercises** on each. They exclude
`assets/screenshots` and `assets/brand/muscle-pal-exploration`.

### Release verification

- TypeScript and all 94 tests passed. The iOS Release simulator build, Android arm64 release APK and Wear OS release bundle built successfully.
- The signed-off exercise video hashes matched all 250 packaged loops in both phone builds. The native package audit also excluded both asset archives. All four iOS bundles report **1.3.0 (5)**. The Android phone APK reports **1.3.0 (7)** and the Wear OS bundle reports **1.3.0 (1000007)**.
- The iPhone simulator verified onboarding, the offline library, camera comparison, half speed, logging, saved appearance and the displayed version. The purchase entry showed the unavailable alert. [Comparison](docs/reviews/phase-4/ios-comparison.png) · [Version](docs/reviews/phase-4/ios-version.png) · [Purchase alert](docs/reviews/phase-4/ios-purchase-fallback.png)
- The Android emulator verified fresh onboarding, the Ice Blue option, the offline library, and three-camera comparison at half speed, plus the app version in Profile. [Comparison](docs/reviews/phase-4/android-comparison.png) · [Version](docs/reviews/phase-4/android-version.png)

### RevenueCat paywall approved

Oktay approved the live paywall before starting Phase 5. The public Privacy Policy and Apple Standard EULA returned HTTP 200. The dark RevenueCat accent is `#6BE5DB` with `#10282B` text. The light variant uses `#006D69` with `#FFFFFF` text. [Store checklist](docs/STORE.md#revenuecat-paywall)

## Earlier body map materials (historical)

Home and the exercise guide use four new front and back body-map renders. Lighter skin tones, soft studio lighting and turquoise details bring the figures closer to the banner athletes. The versions are keyed to the approved base and hit-map hashes. Other content releases fall back to their own base images if either hash differs. Selection uses a thin contour and translucent fill drawn from the actual tap regions so clothing remains visible. Ready muscles use turquoise and fatigued muscles retain their recovery color. iPhone 17e verification covered abs and glutes selection, switching views, and tapping outside to clear.

## Banner and icon refresh

The banner uses an angled portrait of the approved athletes, with the male athlete behind the female athlete as in the original composition. The turquoise dumbbell grip and wordmark sit inside a transparent glass panel. The same banner supplies the Google Play feature graphic and the artwork shared by the portfolio project and privacy page. The dumbbell grip also appears in the launcher and companion icons. The splash retains the chest emblem. The transparent standalone logo uses the dumbbell grip.

## Glass and portrait revisions

The onboarding and Profile portraits use generated adaptations of the two Blender athletes. The supplied banner provided the charcoal outfits, with mint turquoise replacing its lime details. The exercise library continues to use the original Blender loops.

Primary buttons, the active tab and the segmented control have a turquoise gradient and a fine reflected rim. The floating tab bar has a translucent teal tint. The muscle icons use turquoise to mark the worked areas.

## UI revisions before Phase 4

The accent is turquoise, with dark ink on the bright dark-mode fill and white on the deep teal light-mode fill. The welcome player shows the exercise name in its toolbar. The model picker uses the approved generated sportswear portraits based on the exercise athletes.

Exercise detail uses icon controls for comparison, half speed and playback. Compare shows all available synchronized cameras and hides the single-camera picker. The exercise guide retains written cues. The header arrows navigate between exercises. The UI was checked on iPhone 17e using a refreshed JavaScript bundle. Native icon and companion artwork need a fresh native build to preview.

## Phase 3 — Bundled and verified

Muscle Pal bundles content release `v0.4.0` with 45 exercises and 90 approved model deliveries. The final male split squat uses the standard torso with relaxed arms. The pipeline audit verified 250 camera loops and matching posters. The approval records are committed in fitness-automation at `b6d2d2a`. The app import verified the release and media hashes.

TypeScript and all 86 app tests passed. The iPhone 17 Pro simulator verified the expanded library count, search, filters, navigation and playback with remote content disabled. A second flow opened the approved split squat, switched to Front and paused playback. The local update fixture now adds a 46th exercise on top of `v0.4.0`.

Oktay plans to request UI revisions before Phase 4. The content release was assembled locally.

## Earlier exercise revisions (historical)

Both curls now match the squat’s side and three-quarter camera angles. The chin-up wrists stay within 18° of forearm alignment. The bench press uses larger dumbbells and the female bench gap measures about 2.6 cm, compared with about 2.9 cm on the male model. The male upper arms are fuller in the bench press and fly, and the male split squat has a flatter chest profile. The reverse lunge runs at 4.27 seconds per rep with a shorter backward step on the male model to maintain balance.

All 12 revised model deliveries passed production QA. The catalog audit verified 90 model deliveries and 254 camera loops. There are 77 current approvals and 13 models awaiting human review. Pipeline commits are `a84eeb4` and `565bfe9`. [Local review page](http://127.0.0.1:8765/review/index.html)

## Earlier Phase 3 review (historical)

All 45 exercise guides now have validated male and female media. The pipeline audit checked 90 model deliveries, 250 camera loops and matching posters, plus 90 thumbnails. All 27 delivery, publication and workflow tests passed. The existing 30 exercises have 60 current approval records. The 15 additions await review of both models. The app still bundles the approved 30.

The 15 additions are Barbell Curl, Barbell Good Morning, Bodyweight Sumo Squat, Chin-up, Close-grip Bench Press, Dumbbell Bench Press, Dumbbell Fly, Dumbbell Front Raise, Hanging Knee Raise, Paused Barbell Back Squat, Reverse Barbell Curl, Reverse Lunge, Split Squat, Underhand Barbell Row and Wide Push-up.

The overhead dumbbell extension was deferred after its sports top failed the clothing check. The lying triceps extension was deferred after its bar intersected the female model. Their replacements passed the same production checks. The final fitness-automation source commit is `7f24673`.

Open the local review page, select **Needs review**, and inspect the camera loops, equipment contact and instructions for each model before approving. After both models of all 15 lifts have current approvals, Phase 3 can proceed to local release assembly and app bundling. [Local review page](http://127.0.0.1:8765/review/index.html) · [Render preview](docs/reviews/phase-3/exercise-preview.jpg)

## Phase 2 — Offline form coach

Fresh installs open in Dark. Onboarding plays the app’s squat loop with a live camera picker. The exercise name, speed and pause appear in its toolbar.

Compare angles is free. The available cameras share play, pause and half-speed controls, restart together at the loop boundary and correct drift against the primary player. Technique cues appear in the written guide. The original Phase 2 recordings below predate the removal of timed cues and Today’s lift and the later camera layout and accent changes.

[Original Phase 2 walkthrough](docs/reviews/phase-2/form-coach.mp4) · [Original iPhone comparison](docs/reviews/phase-2/iphone-compare.png) · [Original iPad comparison](docs/reviews/phase-2/ipad-compare.png)

TypeScript and 86 Node tests passed, including contrast and legacy content parsing. The 30 imported cue schedules matched the motion specs. iPhone 17 Pro and 13-inch iPad Pro simulator flows covered the camera handoff, comparison, half speed, logging and saved appearance. A separate larger-text iPad run checked the second angle picker and disabling and enabling cues. The navigation and library simulator flows passed. The review recording predates a final layout fix that keeps the playback controls stationary when cues wrap. The iPhone library run verified pause, resume and angle switching after that fix. The Android JavaScript bundle and offline assets exported successfully. Physical-device VoiceOver and Android playback remain unverified in this phase.

Phase 3 expanded the approved library to 45 exercises.

## Phase 1 — Studio identity (historical)

## Visual changes

Fresh installs open in Dark even when the device uses Light. Saved appearance choices persist. Welcome features the app’s own rendered athletes in an interactive three-camera squat study. Searching from Home links directly to the offline exercise guide.

The phone and Watch icons use the male three-quarter barbell back squat at 1.15 seconds from `fitness-automation/dist/barbell_back_squat/male/male_loop_threeq.mp4`. The transparent frame lives in `assets/brand/studio`. Run `swift scripts/make_brand_assets.swift` from the app root to reproduce the orbit mark, launcher layers, splash, notification silhouette, favicon, extension icons and blue highlights. The Watch icon uses a lighter background for its circular mask.

## Dark studio review

[Welcome](docs/reviews/form-studio/welcome.png) · [Appearance](docs/reviews/form-studio/appearance.png) · [Home](docs/reviews/form-studio/home.png) · [Selected camera in the lesson](docs/reviews/form-studio/lesson.png) · [Light Home](docs/reviews/form-studio/light-home.png)

The revised app passed TypeScript and 85 Node tests. A fresh-install iPhone 17 Pro simulator flow on a Light device passed onboarding, camera switching, model selection, the lesson camera handoff and relaunch after choosing Light. The screenshots use a release simulator binary with the revised JavaScript bundle. Native splash configuration was updated separately.

## Earlier Phase 1 captures

| Surface | Light | Dark |
| --- | --- | --- |
| Home | [Light](docs/reviews/phase-1/light-home.png) | [Dark](docs/reviews/phase-1/dark-home.png) |
| Exercises | [Light](docs/reviews/phase-1/light-exercises.png) | [Dark](docs/reviews/phase-1/dark-exercises.png) |
| Barbell Back Squat | [Light](docs/reviews/phase-1/light-detail.png) | [Dark](docs/reviews/phase-1/dark-detail.png) |
| Log sheet | [Light](docs/reviews/phase-1/light-log.png) | [Dark](docs/reviews/phase-1/dark-log.png) |
| Profile | [Light](docs/reviews/phase-1/light-profile.png) | [Dark](docs/reviews/phase-1/dark-profile.png) |
| WidgetKit gallery preview | [Light](docs/reviews/phase-1/light-widget-gallery.png) | [Dark](docs/reviews/phase-1/dark-widget-gallery.png) |
| Purchase-unavailable alert | [Light](docs/reviews/phase-1/light-purchase-unavailable.png) | [Dark](docs/reviews/phase-1/dark-purchase-unavailable.png) |

[Apple Watch Series 11](docs/reviews/phase-1/watch.png) · [Phone icon](assets/brand/icon.png) · [Watch icon](assets/brand/watch-icon.png)

The phone captures are from an iPhone 17 Pro. The iPhone 17e widget gallery shows WidgetKit’s preview entry. watchOS 26.5 exposes one appearance and rejects the simulator light-mode command. The live RevenueCat paywall needs a physical iPhone because the purchase path checks `Device.isDevice`. Both simulator alerts were captured. A real-device paywall capture remains open for review.

## Earlier Phase 1 verification

- All 84 Node tests passed, including WCAG AA text contrast for both schemes. TypeScript passed.
- The iOS release simulator build, standalone Watch simulator build, Android arm64 release build and Wear OS debug build succeeded.
- All 15 repository Maestro flows passed across targeted runs. iOS covered the library, swipe navigation, recovery, logging and Undo, persistence after relaunch, Profile, model playback, rest timer, favorites, routines and the isolated v0.3.1 content fixture. Android covered saved settings, backup import/export, weight-unit conversion and tracking on the final APK. Android tracking used the disposable emulator’s reduced-motion setting so Maestro could tap Undo within its ten-second window.
- Source scan found no previous accent literals or names in the app, widget, Watch, Wear, notification or splash code.

## Review status

The physical-device paywall capture remains open from Phase 1.
