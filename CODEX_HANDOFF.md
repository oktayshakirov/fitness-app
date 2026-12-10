# Muscle Pal review handoff

## Body map materials

Home and the exercise guide use four new front and back body-map renders. Lighter skin tones, soft studio lighting and turquoise details bring the figures closer to the banner athletes. The versions are keyed to the approved base and hit-map hashes. Other content releases fall back to their own base images if either hash differs. Selection uses a thin contour and translucent fill drawn from the actual tap regions so clothing remains visible. Ready muscles use turquoise and fatigued muscles retain their recovery color. iPhone 17e verification covered abs and glutes selection, switching views, and tapping outside to clear.

## Banner and icon refresh

The banner uses an angled portrait of the approved athletes, with the male athlete behind the female athlete as in the original composition. The original chest emblem returns in turquoise across the app, launcher, splash, favicon, notifications and companion icon sources.

## Glass and portrait revisions

The onboarding and Profile portraits use generated adaptations of the two Blender athletes. The supplied banner provided the charcoal outfits, with mint turquoise replacing its lime details. The exercise library continues to use the original Blender loops.

Primary buttons, the active tab and the segmented control have a turquoise gradient and a fine reflected rim. The floating tab bar has a translucent teal tint. The muscle icons use turquoise to mark the worked areas. Home keeps the body map and training stats at the top, then routines and recovery.

## UI revisions before Phase 4

The accent is turquoise, with dark ink on the bright dark-mode fill and white on the deep teal light-mode fill. Home starts with the body map and training stats. The welcome player shows the exercise name in its toolbar. The model picker uses new sportswear portraits rendered from the exercise rigs.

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

Fresh installs open in Dark. Onboarding plays the app’s squat loop with a working camera picker. Today’s lift uses the chosen model and opens the guide at the selected angle. The daily selection prioritizes ready lifts in routines, then ready favourites and other ready exercises. Routines and training stats sit above muscle readiness.

Compare angles and Timed cues are free. The cameras share play, pause and half-speed controls, restart together at the loop boundary and correct drift against the primary player. Captions follow motion-spec timing for the 30 bundled exercises. They occupy a separate band below the model. The default switches them off when a screen reader is active.

[Watch the iPad walkthrough from onboarding to logging](docs/reviews/phase-2/form-coach.mp4) · [iPhone stacked cameras](docs/reviews/phase-2/iphone-compare.png) · [iPad side-by-side cameras](docs/reviews/phase-2/ipad-compare.png)

TypeScript and 86 Node tests passed, including contrast and legacy content parsing. The 30 imported cue schedules matched the motion specs. iPhone 17 Pro and 13-inch iPad Pro simulator flows covered the camera handoff, comparison, half speed, logging and saved appearance. A separate larger-text iPad run checked the second angle picker and disabling and enabling cues. The navigation and library simulator flows passed. The review recording predates a final layout fix that keeps the playback controls stationary when cues wrap. The iPhone library run verified pause, resume and angle switching after that fix. The Android JavaScript bundle and offline assets exported successfully. Physical-device VoiceOver and Android playback remain unverified in this phase.

Phase 2 is ready for visual review. Phase 3 expands the approved exercise library.

## Phase 1 — Studio identity (historical)

## Visual changes

Fresh installs open in Dark even when the device uses Light. Saved appearance choices persist. Welcome and Home feature the app’s own rendered athletes in an interactive three-camera squat study. Choosing a camera on Home opens the offline exercise guide at that angle.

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
